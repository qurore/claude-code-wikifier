import { z } from "zod";
import {
  DomainCategorySchema,
  TechnicalSubtypeSchema,
  KeyFileSchema,
  PublicInterfaceSchema,
  KeyTypeSchema,
  OwnedTableSchema,
  PageRouteSchema,
  ApiEndpointSchema,
  StateManagementSchema,
  AggregateSchema,
  ConfigDependencySchema,
  TestCoverageSchema,
  UiSpecificationSchema
} from "./domain.js";

export const SequenceDiagramSchema = z.object({
  title: z.string(),
  mermaid: z.string(),
  description: z.string().optional()
});
export type SequenceDiagram = z.infer<typeof SequenceDiagramSchema>;

export const TypeRelationshipDiagramSchema = z.object({
  title: z.string(),
  mermaid: z.string(),
  description: z.string().optional()
});
export type TypeRelationshipDiagram = z.infer<typeof TypeRelationshipDiagramSchema>;

export const ArchitectureNodeSchema = z.object({
  id: z.string(),
  label: z.string(),
  type: z.enum(["domain", "service", "database", "external", "component"])
});
export const ArchitectureEdgeSchema = z.object({
  from: z.string(),
  to: z.string(),
  type: z.enum(["uses", "extends", "implements", "imports", "calls", "data_flow"]),
  label: z.string().optional()
});
export const ArchitectureDiagramSchema = z.object({
  name: z.string(),
  nodes: z.array(ArchitectureNodeSchema),
  edges: z.array(ArchitectureEdgeSchema)
});
export type ArchitectureDiagram = z.infer<typeof ArchitectureDiagramSchema>;

const BaseWikiFields = {
  name: z.string().min(1),
  category: DomainCategorySchema,
  description: z.string(),
  responsibilities: z.array(z.string()),
  dependencies: z.array(z.string()),
  keyFiles: z.array(KeyFileSchema),
  publicInterfaces: z.array(PublicInterfaceSchema).optional(),
  keyTypes: z.array(KeyTypeSchema).optional(),
  ownedTables: z.array(OwnedTableSchema).optional(),
  pageRoutes: z.array(PageRouteSchema).optional(),
  apiEndpoints: z.array(ApiEndpointSchema).optional(),
  stateManagement: z.array(StateManagementSchema).optional(),
  aggregates: z.array(AggregateSchema).optional(),
  sequenceDiagrams: z.array(SequenceDiagramSchema).max(3).optional(),
  typeRelationshipDiagrams: z.array(TypeRelationshipDiagramSchema).optional(),
  configDependencies: z.array(ConfigDependencySchema).optional(),
  testCoverage: TestCoverageSchema.optional(),
  uiSpecifications: z.array(UiSpecificationSchema).optional(),
  architectureDiagram: ArchitectureDiagramSchema.optional()
};

export const TechnicalDomainSchema = z.object({
  ...BaseWikiFields,
  domainType: z.literal("technical"),
  technicalSubtype: TechnicalSubtypeSchema,
  implementationNotes: z.string(),
  usageExamples: z.array(z.string()).optional(),
  internalHelpers: z.array(z.string()).optional()
});

export type TechnicalDomain = z.infer<typeof TechnicalDomainSchema>;

export interface BusinessDomain {
  name: string;
  category: z.infer<typeof DomainCategorySchema>;
  domainType: "business";
  description: string;
  businessLogic: string;
  responsibilities: string[];
  dependencies: string[];
  keyFiles: z.infer<typeof KeyFileSchema>[];
  publicInterfaces?: z.infer<typeof PublicInterfaceSchema>[];
  keyTypes?: z.infer<typeof KeyTypeSchema>[];
  ownedTables?: z.infer<typeof OwnedTableSchema>[];
  pageRoutes?: z.infer<typeof PageRouteSchema>[];
  apiEndpoints?: z.infer<typeof ApiEndpointSchema>[];
  stateManagement?: z.infer<typeof StateManagementSchema>[];
  aggregates?: z.infer<typeof AggregateSchema>[];
  sequenceDiagrams?: SequenceDiagram[];
  typeRelationshipDiagrams?: TypeRelationshipDiagram[];
  configDependencies?: z.infer<typeof ConfigDependencySchema>[];
  testCoverage?: z.infer<typeof TestCoverageSchema>;
  uiSpecifications?: z.infer<typeof UiSpecificationSchema>[];
  architectureDiagram?: ArchitectureDiagram;
  children?: (BusinessDomain | TechnicalDomain)[];
}

export const BusinessDomainSchema: z.ZodType<BusinessDomain> = z.lazy(() =>
  z.object({
    ...BaseWikiFields,
    domainType: z.literal("business"),
    businessLogic: z.string(),
    children: z.array(z.union([BusinessDomainSchema, TechnicalDomainSchema])).optional()
  })
);

export const WikiSectionSchema: z.ZodType<BusinessDomain | TechnicalDomain> = z.union([
  BusinessDomainSchema,
  TechnicalDomainSchema
]);

export type WikiSection = BusinessDomain | TechnicalDomain;
