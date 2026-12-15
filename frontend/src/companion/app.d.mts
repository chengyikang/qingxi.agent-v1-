import type { ChatMessage, TrustProfile, SendMessageResponse } from '@/types'
interface Remote {
  userId:string
  since?:string
  history():Promise<ChatMessage[]>
  trust():Promise<TrustProfile>
  send(text:string, preferences:{tone:number;seed:number;phase?:number;heart?:boolean;traits?:number[];reference?:string}):Promise<SendMessageResponse>
}
export function mount(root:HTMLElement,remote?:Remote):()=>void
