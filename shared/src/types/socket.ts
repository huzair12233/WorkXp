export type ClientMessageType =
  | 'task:update'
  | 'task:create'
  | 'task:delete'
  | 'sprint:update'
  | 'standup:post'
  | 'wiki:update'
  | 'presence:join'
  | 'presence:leave'
  | 'notification:read';

export interface ClientMessage<T = unknown> {
  type: ClientMessageType;
  payload: T;
  roomId?: string;
  timestamp: number;
}

export interface ServerMessage<T = unknown> {
  type: string;
  payload: T;
  senderId?: string;
  timestamp: number;
}
