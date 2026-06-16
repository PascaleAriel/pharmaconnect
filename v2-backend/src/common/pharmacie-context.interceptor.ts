import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';

/**
 * Intercepteur global qui extrait le header X-Pharmacie-Id
 * et le rend disponible dans req.pharmacieId pour tous les contrôleurs.
 */
@Injectable()
export class PharmacieContextInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();

    // Priority: header > query param > JWT payload (staff)
    const headerValue = request.headers['x-pharmacie-id'];
    const queryValue = request.query?.pharmacieId || request.query?.pharmacie_id || request.query?.id;
    const jwtValue = request.user?.pharmacieId;

    const pharmacieId = headerValue || queryValue || jwtValue;

    request.pharmacieId = pharmacieId ? parseInt(pharmacieId as string, 10) : null;

    return next.handle();
  }
}
