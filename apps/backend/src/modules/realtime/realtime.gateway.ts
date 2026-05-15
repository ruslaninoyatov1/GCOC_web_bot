import {
  ConnectedSocket,
  OnGatewayConnection,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { JwtService } from '@nestjs/jwt';
import type { Socket, Server } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: '/realtime',
})
export class RealtimeGateway implements OnGatewayConnection {
  @WebSocketServer()
  server!: Server;

  constructor(private readonly jwtService: JwtService) {}

  async handleConnection(@ConnectedSocket() client: Socket) {
    const authToken =
      (typeof client.handshake.auth?.token === 'string' ? client.handshake.auth.token : null) ??
      (typeof client.handshake.query?.token === 'string' ? client.handshake.query.token : null);

    if (!authToken) {
      return;
    }

    const rawToken = authToken.startsWith('Bearer ') ? authToken.slice(7) : authToken;

    try {
      const payload = await this.jwtService.verifyAsync<{
        sub: string;
        role: string;
      }>(rawToken);

      client.join(`user:${payload.sub}`);
      client.join(`role:${payload.role}`);
    } catch {
      client.disconnect(true);
    }
  }
}
