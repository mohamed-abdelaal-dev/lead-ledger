import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
    @Get()
    getHealth() {
        return {
            status: 'ok',
            name: 'LeadLedger API',
            version: '1.0.0',
            docs: 'All endpoints are prefixed with /api (e.g., /api/leads, /api/auth/login)',
        };
    }
}
