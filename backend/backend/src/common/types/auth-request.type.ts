// Authenticated request type — NestJS @Request() uchun
export interface AuthRequest {
  user: {
    id: string;
    email: string;
    role: string;
    name?: string;
  };
}
