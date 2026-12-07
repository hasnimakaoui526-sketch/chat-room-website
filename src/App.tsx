import { useCallback, useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import type { Room, Message } from './types';
import JoinScreen from './components/JoinScreen';
import RoomList from './components/RoomList';
import ChatRoom from './components/ChatRoom';

type Screen =
  | { name: 'join' }
  | { name: 'rooms' }
  | { name: 'chat'; room: Room };

const NICKNAME_KEY = 'chat-nickname';
const HEARTBEAT_MS = 30_000;

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'join' });
  const [rooms, setRooms] = useState<Room[]>([]);
  const [roomsLoading, setRoomsLoading] = useState(true);
  const [roomsError, setRoomsError] = useState<string | null>(null);

  const [messages, setMessages] = useState<Message[]>([]);
  const [connected, setConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);

  const nickname =
    screen.name === 'join' ? '' : (localStorage.getItem(NICKNAME_KEY) ?? '');

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        localStorage.removeItem(NICKNAME_KEY);
        setScreen({ name: 'join' });
      } else if (session?.user && screen.name === 'join') {
        const metaNick = session.user.user_metadata?.nickname;
        if (metaNick) localStorage.setItem(NICKNAME_KEY, metaNick);
        setScreen({ name: 'rooms' });
      }
    });
    return () => subscription.unsubscribe();
  }, [screen.name]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const metaNick = data.session?.user?.user_metadata?.nickname;
      if (metaNick) {
        localStorage.setItem(NICKNAME_KEY, metaNick);
        setScreen({ name: 'rooms' });
      } else if (localStorage.getItem(NICKNAME_KEY)) {
        setScreen({ name: 'rooms' });
      }
    });
  }, []);

  const loadRooms = useCallback(async () => {
    const { data, error } = await supabase
      .from('rooms')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      setRoomsError('تعذّر تحميل الغرف، تحقق من الاتصال وحاول مجدداً');
    } else {
      setRooms(data ?? []);
      setRoomsError(null);
    }
    setRoomsLoading(false);
  }, []);

  useEffect(() => {
    if (screen.name !== 'rooms') return;
    loadRooms();
    const channel = supabase
      .channel('rooms-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rooms' }, loadRooms)
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [screen.name, loadRooms]);

  useEffect(() => {
    if (screen.name !== 'chat') return;
    const room = screen.room;
    let cancelled = false;
    let heartbeat: ReturnType<typeof setInterval>;

    const channel = supabase
      .channel(`room-${room.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `room_id=eq.${room.id}`,
        },
        (payload) => {
          const msg = payload.new as Message;
          setMessages((prev) =>
            prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]
          );
        }
      )
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState<{ nickname: string }>();
        const users = Object.values(state)
          .map((entries) => entries[0]?.nickname)
          .filter((n): n is string => Boolean(n));
        setOnlineUsers([...new Set(users)].sort((a, b) => a.localeCompare(b, 'ar')));
      })
      .on('presence', { event: 'join' }, () => setConnected(true))
      .subscribe((status) => {
        if (status === 'SUBSCRIBED' && !cancelled) {
          setConnected(true);
          channel.track({ nickname });
          heartbeat = setInterval(() => {
            if (document.visibilityState !== 'hidden') {
              channel.track({ nickname });
            }
          }, HEARTBEAT_MS);
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          setConnected(false);
        }
      });

    supabase
      .from('messages')
      .select('*')
      .eq('room_id', room.id)
      .order('created_at', { ascending: true })
      .then(({ data }) => {
        if (!cancelled) setMessages(data ?? []);
      });

    return () => {
      cancelled = true;
      clearInterval(heartbeat);
      supabase.removeChannel(channel);
    };
  }, [screen.name, nickname, screen.room]);

  const handleJoin = (nick: string) => {
    localStorage.setItem(NICKNAME_KEY, nick);
    setScreen({ name: 'rooms' });
  };

  const handleSignIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    const { data } = await supabase.auth.getUser();
    const metaNick = data.user?.user_metadata?.nickname;
    localStorage.setItem(NICKNAME_KEY, metaNick ?? email.split('@')[0]);
    setScreen({ name: 'rooms' });
  };

  const handleSignUp = async (nick: string, email: string, password: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { nickname: nick } },
    });
    if (error) throw error;
    localStorage.setItem(NICKNAME_KEY, nick);
    setScreen({ name: 'rooms' });
  };

  const handleSignOut = () => {
    localStorage.removeItem(NICKNAME_KEY);
    void supabase.auth.signOut();
    setScreen({ name: 'join' });
  };

  const handleCreateRoom = async (name: string, description: string) => {
    const { data, error } = await supabase
      .from('rooms')
      .insert({ name, description, created_by: nickname })
      .select()
      .maybeSingle();
    if (error) throw error;
    if (data) setScreen({ name: 'chat', room: data });
    void loadRooms();
  };

  const handleSend = async (content: string) => {
    if (screen.name !== 'chat') return;
    const optimistic: Message = {
      id: crypto.randomUUID(),
      room_id: screen.room.id,
      nickname,
      content,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimistic]);
    const { data, error } = await supabase
      .from('messages')
      .insert({ room_id: screen.room.id, nickname, content })
      .select()
      .maybeSingle();
    if (error || !data) {
      setMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
      return;
    }
    setMessages((prev) => {
      const withoutOptimistic = prev.filter((m) => m.id !== optimistic.id);
      return withoutOptimistic.some((m) => m.id === data.id)
        ? withoutOptimistic
        : [...withoutOptimistic, data];
    });
  };

  if (screen.name === 'join')
    return <JoinScreen onJoin={handleJoin} onSignIn={handleSignIn} onSignUp={handleSignUp} />;

  if (screen.name === 'chat')
    return (
      <ChatRoom
        room={screen.room}
        nickname={nickname}
        messages={messages}
        connected={connected}
        onlineUsers={onlineUsers}
        onBack={() => {
          setMessages([]);
          setOnlineUsers([]);
          setScreen({ name: 'rooms' });
        }}
        onSend={handleSend}
      />
    );

  return (
    <RoomList
      rooms={rooms}
      nickname={nickname}
      loading={roomsLoading}
      error={roomsError}
      onEnterRoom={(room) => setScreen({ name: 'chat', room })}
      onCreateRoom={handleCreateRoom}
      onSignOut={handleSignOut}
    />
  );
}
