import { ApiProperty } from '@nestjs/swagger';
import { IsObject } from 'class-validator';

export class WebhookDto {
    @ApiProperty({
        description: 'Event type',
        example: 'charge.success',
    })
    event: string;

    @ApiProperty({
        description: 'Event data',
    })
    data: any;
}
