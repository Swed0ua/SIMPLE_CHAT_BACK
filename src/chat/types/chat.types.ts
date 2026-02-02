export enum ChatType {
  DIRECT = 'direct',
  GROUP = 'group',
}

export enum ChatMemberRole {
  ADMIN = 'admin',
  MEMBER = 'member',
}

export enum AddMemberStatus {
  EXISTING = 'existing',
  ADDED = 'added',
}

export type AddMemberResponse = {
  [userId: string]: {
    status: AddMemberStatus;
    role: ChatMemberRole | null | undefined;
  };
};
