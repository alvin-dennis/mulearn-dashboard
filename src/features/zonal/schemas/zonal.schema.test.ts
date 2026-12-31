import { describe, expect, it } from "vitest";
import { DistrictStudentItemSchema } from "@/features/district/schemas/district.schema";
import { CollegeListSchema, StudentListSchema } from "./zonal.schema";

// What the API really sends: no user_id, and nulls for new members.
const student = {
  full_name: "Asha Nair",
  muid: "ashanair@mulearn",
  karma: null,
  rank: null,
  level: null,
};

describe("region list schemas", () => {
  it("accepts zonal students without an ID, karma, rank or level", () => {
    const result = StudentListSchema.parse({ data: [student] });
    expect(result.data).toEqual([student]);
  });

  it("accepts the same student from the district API", () => {
    expect(DistrictStudentItemSchema.parse(student)).toEqual(student);
  });

  it("accepts colleges without a lead number", () => {
    const college = {
      id: "c1",
      title: "Harbour College",
      code: "HCS",
      level: null,
      lead: null,
    };
    expect(CollegeListSchema.parse({ data: [college] }).data[0]).toMatchObject({
      code: "HCS",
      lead: null,
    });
  });
});
