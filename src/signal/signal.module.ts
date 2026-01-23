import { Module } from "@nestjs/common";
import { SignalingGateway } from "./signal.gateway";

@Module({
    providers: [SignalingGateway],
})

export class SignalModule {}