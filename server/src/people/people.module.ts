import { Module } from '@nestjs/common';
import { PeopleController } from '@/people/people.controller';
import { PeopleService } from '@/people/people.service';

@Module({
  controllers: [PeopleController],
  providers: [PeopleService],
  exports: [PeopleService],
})
export class PeopleModule {}
