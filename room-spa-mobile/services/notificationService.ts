
export const configureNotifications = () => {
  console.log('Push notifications disabled in this build');
};


export const registerForPushNotifications = async (): Promise<string | null> => {
  console.log('Push notification registration disabled in this build');
  return null;
};


export const registerFCMToken = async (token: string): Promise<boolean> => {
  console.log('FCM token registration disabled in this build');
  return false;
};
