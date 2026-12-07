export interface Room {
  id: string;
  name: string;
  description: string | null;
  created_by: string | null;
  created_at: string;
}

export interface Message {
  id: string;
  room_id: string;
  nickname: string;
  content: string;
  created_at: string;
}
