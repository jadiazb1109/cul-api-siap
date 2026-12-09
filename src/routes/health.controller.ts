import { Controller, Get } from '@nestjs/common';

@Controller()
export class HealthController {
  @Get()
  health(): string {
    return 'ok';
  }
}
