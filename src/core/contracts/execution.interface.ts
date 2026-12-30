export interface ExecutionRequest{idempotencyKey:string;portfolioId:string;signalId:string;symbol:string;side:"BUY"|"SELL";quantity:number}
export interface ExecutionResult{executionId:string;status:"accepted"|"rejected"}
export interface ExecutionPort{execute(request:ExecutionRequest):Promise<ExecutionResult>}