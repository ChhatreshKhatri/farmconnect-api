export interface Env {
  DB: D1Database;
  JWT_SECRET: string;
  JWT_ISSUER: string;
}

export type UserRole = "Owner" | "Supplier";

export interface JwtClaims {
  role: UserRole;
  name: string;
  userId: string;
  iat: number;
  nbf: number;
  exp: number;
  iss: string;
  aud: string;
}

export interface PublicUser {
  Id: string;
  Name: string;
  UserName: string;
  Email: string;
  PhoneNumber: string;
  UserRole: UserRole;
}

export interface AppVariables {
  user: JwtClaims;
}

export type AppEnv = {
  Bindings: Env;
  Variables: AppVariables;
};
