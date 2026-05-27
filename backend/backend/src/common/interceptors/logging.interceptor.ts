import {
  Injectable, NestInterceptor, ExecutionContext,
  CallHandler, Logger,
} from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const { method, url, ip } = req;
    const start = Date.now();
    const userAgent = req.headers['user-agent'] || '';
    const userId = req.user?.id || '-';

    return next.handle().pipe(
      tap(() => {
        const res = context.switchToHttp().getResponse();
        const ms = Date.now() - start;
        if (process.env.NODE_ENV !== 'production' || ms > 1000) {
          this.logger.log(
            `${method} ${url} → ${res.statusCode} | ${ms}ms | user:${userId} | ${ip}`,
          );
        }
      }),
      catchError((err) => {
        const ms = Date.now() - start;
        this.logger.warn(
          `${method} ${url} → ERROR | ${ms}ms | user:${userId} | ${ip}`,
        );
        return throwError(() => err);
      }),
    );
  }
}
