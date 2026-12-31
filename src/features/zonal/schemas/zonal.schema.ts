import { z } from "zod";

export const PaginatedDataSchema = <T extends z.ZodTypeAny>(schema: T) =>
  z.object({
    data: z.array(schema).default([]),
    pagination: z
      .object({
        count: z.number().default(0),
        totalPages: z.number().default(1),
        isNext: z.boolean().default(false),
        isPrev: z.boolean().default(false),
        nextPage: z.number().nullable().optional(),
      })
      .optional(),
  });

export const StudentList = z.object({
  full_name: z.string(),
  muid: z.string(),
  // Null for members without a wallet, rank or level yet.
  karma: z.number().int().nullable(),
  rank: z.number().int().nullable(),
  level: z.string().nullable(),
});
export type StudentData = z.infer<typeof StudentList>;
export const StudentListSchema = PaginatedDataSchema(StudentList);

export const CollegeList = z.object({
  id: z.string(),
  title: z.string(),
  code: z.string(),
  level: z.coerce.number().int().nullable(),
  lead: z.string().nullable(),
  // The API doesn't always send this.
  lead_number: z.string().nullish(),
});
export type CollegeData = z.infer<typeof CollegeList>;
export const CollegeListSchema = PaginatedDataSchema(CollegeList);

export const ZoneDetailsSchema = z.object({
  zone: z.string(),
  rank: z.number().int().nullable(),
  zonal_lead: z.string().nullable(),
  karma: z.number().int().nullable(),
  total_members: z.number().int(),
  active_members: z.number().int(),
});
export const ZoneSchema = ZoneDetailsSchema;

export const TopDistrict = z.object({
  district: z.string(),
  rank: z.number().int(),
  karma: z.number().int().nullable(),
});
export const TopDistrictSchema = z.array(TopDistrict);

export const StudentLevel = z.object({
  level_order: z.number().int(),
  students_count: z.number().int(),
});
export const StudentLevelSchema = z.array(StudentLevel);
