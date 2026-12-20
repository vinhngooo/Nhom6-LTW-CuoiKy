import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useAuth } from '../contexts/AuthContext';
import { resetFeed } from '../features/feed/feedSlice.js';
import { clearUnread } from '../features/notifications/notificationsSlice.js';

const AuthStoreSync = () => {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const userId = user?.id ?? null;

  useEffect(() => {
    dispatch(resetFeed());
    dispatch(clearUnread());
  }, [dispatch, userId]);

  return null;
};

export default AuthStoreSync;