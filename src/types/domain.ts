import { z } from "zod";

export const DomainCategorySchema = z.enum(["core", "infrastructure", "support", "external"]);
export type DomainCategory = z.infer<typeof DomainCategorySchema>;

export const DomainTypeSchema = z.enum(["business", "technical"]);
export type DomainType = z.infer<typeof DomainTypeSchema>;

export const TechnicalSubtypeSchema = z.enum([
  "api",
  "page",
  "component",
  "database",
  "service",
  "worker",
  "config",
  "test"
]);
export type TechnicalSubtype = z.infer<typeof TechnicalSubtypeSchema>;

export const DddClassificationSchema = z
  .enum(["entity", "value_object", "domain_service", "domain_event", "specification"])
  .nullable();
export type DddClassification = z.infer<typeof DddClassificationSchema>;

const KeyFileObjectSchema = z.object({
  path: z.string(),
  symbol: z.string().optional(),
  lines: z.tuple([z.number().int().nonnegative(), z.number().int().nonnegative()]).optional()
});
export const KeyFileSchema = z.union([z.string(), KeyFileObjectSchema]);
export type KeyFile = z.infer<typeof KeyFileSchema>;

export const PublicInterfaceSchema = z.object({
  name: z.string(),
  type: z.enum(["function", "class", "interface", "type", "constant", "enum"]),
  description: z.string(),
  signature: z.string().optional()
});
export type PublicInterface = z.infer<typeof PublicInterfaceSchema>;

export const KeyTypeSchema = z.object({
  name: z.string(),
  description: z.string(),
  category: z.enum(["interface", "type", "enum", "zod_schema", "class"]),
  dddClassification: DddClassificationSchema.optional()
});
export type KeyType = z.infer<typeof KeyTypeSchema>;

export const OwnedTableSchema = z.object({
  name: z.string(),
  description: z.string(),
  columns: z.array(z.object({ name: z.string(), type: z.string() })).optional(),
  rls: z.string().optional()
});
export type OwnedTable = z.infer<typeof OwnedTableSchema>;

export const PageRouteSchema = z.object({
  url: z.string(),
  description: z.string(),
  layout: z.string().optional()
});
export type PageRoute = z.infer<typeof PageRouteSchema>;

export const ApiEndpointSchema = z.object({
  method: z.enum(["GET", "POST", "PUT", "PATCH", "DELETE"]),
  path: z.string(),
  description: z.string(),
  auth: z.string().optional()
});
export type ApiEndpoint = z.infer<typeof ApiEndpointSchema>;

export const StateManagementSchema = z.object({
  name: z.string(),
  type: z.enum(["context", "hook", "store", "atom"]),
  description: z.string()
});
export type StateManagement = z.infer<typeof StateManagementSchema>;

export const AggregateSchema = z.object({
  root: z.string(),
  members: z.array(z.string()),
  invariants: z.array(z.string()),
  consistencyBoundary: z.string(),
  repositoryInterface: z.string().optional()
});
export type Aggregate = z.infer<typeof AggregateSchema>;

export const ConfigDependencySchema = z.object({
  name: z.string(),
  description: z.string(),
  required: z.boolean()
});
export type ConfigDependency = z.infer<typeof ConfigDependencySchema>;

export const TestCoverageSchema = z.object({
  testFiles: z.array(z.string()),
  linePercent: z.number().min(0).max(100).optional(),
  branchPercent: z.number().min(0).max(100).optional()
});
export type TestCoverage = z.infer<typeof TestCoverageSchema>;

export const UiSpecificationSchema = z.object({
  componentName: z.string(),
  description: z.string(),
  interactions: z.array(z.string()).optional(),
  layout: z.string().optional()
});
export type UiSpecification = z.infer<typeof UiSpecificationSchema>;
