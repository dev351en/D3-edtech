import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 start-4 z-50 w-72 md:bottom-5">
      <Alert variant="warning" className="bg-background shadow-lg">
        <WifiOff aria-hidden="true" />
        <AlertTitle>Offline Mode</AlertTitle>
        <AlertDescription>Showing cached workspace until reconnected.</AlertDescription>
      </Alert>
    </div>
  );
};
