export type RootStackParamList = {
  Main: undefined;
  Invitation: {
    mode: 'create' | 'view';
    invitationId?: string;
  };
};

export type MainTabParamList = {
  Home: undefined;
  Notifications: undefined;
  Settings: undefined;
};
