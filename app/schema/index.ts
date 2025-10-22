import { Type, Static } from '@sinclair/typebox';

const HealthSchema = Type.Object({
  status: Type.Union([
    Type.Literal("healthly"),
    Type.Literal("unhealthly"),
    Type.Literal("unknown"),
  ]),
  uptime: Type.Number({ minimum: 0 }),
  timestamp: Type.String({ format: 'date-time' }),
  message: Type.String(),
  version: Type.String(),
  environment: Type.String(),
  services: Type.Object({
    database: Type.Object({
      status: Type.Union([Type.Literal("connected"), Type.Literal("disconnected"), Type.Literal("error")]),
      responseTime: Type.Optional(Type.Number({ minimum: 0 })),
      lastChecked: Type.String({ format: 'date-time' }),
    }),
    redis: Type.Optional(Type.Object({
      status: Type.Union([Type.Literal("connected"), Type.Literal("disconnected"), Type.Literal("error")]),
      responseTime: Type.Optional(Type.Number({ minimum: 0 })),
      lastChecked: Type.String({ format: 'date-time' }),
    })),
  }),
  memory: Type.Object({
    used: Type.Number({ minimum: 0 }),
    total: Type.Number({ minimum: 0 }),
    percentage: Type.Number({ minimum: 0, maximum: 100 }),
  }),
  cpu: Type.Object({
    usage: Type.Number({ minimum: 0, maximum: 100 }),
    loadAverage: Type.Array(Type.Number()),
  }),
});


type Health = Static<typeof HealthSchema>;


const HealtErrorSchema = Type.Object({
  status: Type.Literal("error"),
  message: Type.String(),
  timestamp: Type.String({ format: 'date-time' }),
  code: Type.Optional(Type.String()),
})

type HealthError = Static<typeof HealtErrorSchema>;


export { Health, HealthError, HealtErrorSchema, HealthSchema }

