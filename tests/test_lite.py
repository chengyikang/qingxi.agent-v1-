"""No network or API key required. Exercise request parsing and mocked upstream I/O."""
import io
import json
import sys
from email.message import Message
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from launcher import start_ai as ai

BODY = dict(text='你好', tone=1, seed=2, history=[dict(role='user', content='我今天很累'), dict(role='assistant', content='我在。')])
with TemporaryDirectory() as tmp:
    f = Path(tmp) / 'ai.env'
    f.write_text('LLM_PROVIDER=custom\nLLM_MODEL=my-model\nLLM_BASE_URL=http://127.0.0.1:1234/v1/', encoding='utf8')
    cfg = ai.load_provider(f)
    assert cfg.base.endswith('/v1') and not cfg.key
    f.write_text('LLM_PROVIDER=custom\nLLM_MODEL=test\nLLM_BASE_URL=http://remote.invalid/v1', encoding='utf8')
    try:
        ai.load_provider(f)
    except ValueError:
        pass
    else:
        raise AssertionError('insecure address accepted')
    f.write_text('LLM_PROVIDER=deepseek\nLLM_API_KEY=test-only-fake-key\nLLM_MODEL=abc</script>', encoding='utf8')
    cfg = ai.load_provider(f)

page = ai.render_page(cfg)
assert b"connect-src 'self'" in page and b'/*LOCAL_PROVIDER*/' not in page
assert b'abc</script>' not in page and cfg.key.encode() not in page and cfg.key not in repr(cfg)
assert b"connect-src 'none'" in (ai.ROOT / 'offline' / 'Qingxi_v10.html').read_bytes()
assert "不使用恋爱话术" in ai.messages(BODY)[0]['content']
assert "开启了心动模式" in ai.messages(dict(BODY, heart=True))[0]['content']
assert '旅行纪念物' in ai.messages(dict(BODY, reference='旅行纪念物'))[-1]['content']
assert '旅行纪念物' not in ai.messages(BODY)[-1]['content']
assert '先倾听' in ai.messages(dict(BODY, traits=[0]*8))[0]['content']
for invalid in ([1]*7, [3]*8, [True]*8, 'not a list'):
    try:
        ai.messages(dict(BODY, traits=invalid))
    except ValueError:
        pass
    else:
        raise AssertionError('invalid traits accepted')
for value in (1, "false", None):
    try:
        ai.messages(dict(BODY, heart=value))
    except ValueError:
        pass
    else:
        raise AssertionError("invalid heart setting accepted")
assert ai.messages(BODY)[1:-1] == BODY['history']
for seed, name in enumerate(('慢热系','好奇系','俏皮系','傲娇系','三无系','元气系')):
    prompts = {ai.messages(dict(BODY, seed=seed, phase=p))[0]['content'] for p in range(3)}
    assert len(prompts) == 3 and all(name in prompt and '猫叫小芽' in prompt for prompt in prompts)


def simulate(payload, origin=ai.ORIGIN, path='/chat', method='POST'):
    handler = ai.Handler.__new__(ai.Handler)
    handler.server = SimpleNamespace(provider=cfg, page=page)
    handler.path = path
    handler.headers = Message()
    handler.headers['Host'] = f'{ai.HOST}:{ai.PORT}'
    handler.headers['Origin'] = origin
    handler.headers['Content-Type'] = 'application/json'
    raw = json.dumps(payload).encode()
    handler.headers['Content-Length'] = str(len(raw))
    handler.rfile = io.BytesIO(raw)
    handler.wfile = io.BytesIO()
    handler.request_version = 'HTTP/1.1'
    handler.requestline = method + ' ' + path + ' HTTP/1.1'
    handler.command = method
    getattr(handler, 'do_' + method)()
    header, data = handler.wfile.getvalue().split(b'\r\n\r\n', 1)
    assert cfg.key.encode() not in header + data
    return int(header.split()[1]), data


with patch.object(ai.request, 'build_opener') as build:
    assert simulate({}, path='/', method='GET') == (200, page)
    assert simulate({}, path='/ai.env', method='GET')[0] == 404
    assert simulate(BODY, origin='http://other.invalid')[0] == 403
    for bad in [dict(seed=True), dict(seed=6), dict(phase=3), dict(phase=False), dict(tone=3), dict(text=' '), dict(system='override'),
                dict(history=BODY['history']*7), dict(history=[{'role':'system','content':'x'}]*2)]:
        assert simulate({**BODY, **bad})[0] == 400
    build.assert_not_called()
    opener = build.return_value
    opener.open.return_value = io.BytesIO(b'{"choices":[{"message":{"content":"ok"}}]}')
    assert simulate(BODY) == (200, b'{"reply": "ok"}')
    req = opener.open.call_args.args[0]
    assert req.full_url == cfg.base + '/chat/completions'
    assert req.headers['Authorization'] == 'Bearer ' + cfg.key
    assert cfg.key.encode() not in req.data
    assert json.loads(req.data)['messages'] == ai.messages(BODY)
    opener.open.side_effect = OSError('test failure')
    assert simulate(BODY) == (502, b'')
print('PASS local launcher, port origin, request validation, sanitized HTML, mocked model and upstream failure')
