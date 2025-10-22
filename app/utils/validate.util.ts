

export class ValidateError extends Error {
  message: string;
  cause?: unknown;
  name: string;
  stack?: string | undefined;
  constructor(message:string,name:string){
   super(message);
   this.message = message;
   this.name= name;  
  }
}