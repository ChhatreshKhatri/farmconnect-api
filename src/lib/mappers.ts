import type { PublicUser, UserRole } from "../types";

export function buildPublicUser(row: Record<string, unknown>, prefix = "User_"): PublicUser | null {
  const id = row[`${prefix}Id`];
  if (typeof id !== "string") return null;
  return {
    Id: id,
    Name: String(row[`${prefix}Name`] ?? ""),
    UserName: String(row[`${prefix}UserName`] ?? ""),
    Email: String(row[`${prefix}Email`] ?? ""),
    PhoneNumber: String(row[`${prefix}PhoneNumber`] ?? ""),
    UserRole: String(row[`${prefix}UserRole`] ?? "") as UserRole,
  };
}

export function mapFeedRow(row: Record<string, unknown>) {
  return {
    FeedId: row.FeedId as number,
    FeedName: String(row.FeedName ?? ""),
    Type: String(row.Type ?? ""),
    Description: String(row.Description ?? ""),
    Quantity: Number(row.Quantity ?? 0),
    Unit: String(row.Unit ?? ""),
    PricePerUnit: Number(row.PricePerUnit ?? 0),
    Image: String(row.Image ?? ""),
    UserId: String(row.UserId ?? ""),
    User: buildPublicUser(row),
  };
}

export function mapMedicineRow(row: Record<string, unknown>) {
  return {
    MedicineId: row.MedicineId as number,
    MedicineName: String(row.MedicineName ?? ""),
    Brand: String(row.Brand ?? ""),
    Category: String(row.Category ?? ""),
    Description: String(row.Description ?? ""),
    Quantity: Number(row.Quantity ?? 0),
    Unit: String(row.Unit ?? ""),
    PricePerUnit: Number(row.PricePerUnit ?? 0),
    Image: String(row.Image ?? ""),
    UserId: String(row.UserId ?? ""),
    User: buildPublicUser(row),
  };
}

export function mapLivestockRow(row: Record<string, unknown>) {
  return {
    LivestockId: row.LivestockId as number,
    Name: String(row.Name ?? ""),
    Species: String(row.Species ?? ""),
    Age: Number(row.Age ?? 0),
    Breed: String(row.Breed ?? ""),
    HealthCondition: (row.HealthCondition as string | null) ?? null,
    Location: String(row.Location ?? ""),
    VaccinationStatus: String(row.VaccinationStatus ?? ""),
    UserId: String(row.UserId ?? ""),
    User: buildPublicUser(row),
  };
}

export function mapFeedbackRow(row: Record<string, unknown>) {
  return {
    FeedbackId: row.FeedbackId as number,
    UserId: String(row.UserId ?? ""),
    FeedbackText: String(row.FeedbackText ?? ""),
    Date: String(row.Date ?? ""),
    User: buildPublicUser(row),
  };
}

export function mapRequestRow(row: Record<string, unknown>) {
  const feed =
    row.Feed_FeedId !== null && row.Feed_FeedId !== undefined
      ? {
          FeedId: row.Feed_FeedId as number,
          FeedName: String(row.Feed_FeedName ?? ""),
          Type: String(row.Feed_Type ?? ""),
          Description: String(row.Feed_Description ?? ""),
          Quantity: Number(row.Feed_Quantity ?? 0),
          Unit: String(row.Feed_Unit ?? ""),
          PricePerUnit: Number(row.Feed_PricePerUnit ?? 0),
          Image: String(row.Feed_Image ?? ""),
          UserId: String(row.Feed_UserId ?? ""),
        }
      : null;

  const medicine =
    row.Med_MedicineId !== null && row.Med_MedicineId !== undefined
      ? {
          MedicineId: row.Med_MedicineId as number,
          MedicineName: String(row.Med_MedicineName ?? ""),
          Brand: String(row.Med_Brand ?? ""),
          Category: String(row.Med_Category ?? ""),
          Description: String(row.Med_Description ?? ""),
          Quantity: Number(row.Med_Quantity ?? 0),
          Unit: String(row.Med_Unit ?? ""),
          PricePerUnit: Number(row.Med_PricePerUnit ?? 0),
          Image: String(row.Med_Image ?? ""),
          UserId: String(row.Med_UserId ?? ""),
        }
      : null;

  const livestock =
    row.Live_LivestockId !== null && row.Live_LivestockId !== undefined
      ? {
          LivestockId: row.Live_LivestockId as number,
          Name: String(row.Live_Name ?? ""),
          Species: String(row.Live_Species ?? ""),
          Age: Number(row.Live_Age ?? 0),
          Breed: String(row.Live_Breed ?? ""),
          HealthCondition: (row.Live_HealthCondition as string | null) ?? null,
          Location: String(row.Live_Location ?? ""),
          VaccinationStatus: String(row.Live_VaccinationStatus ?? ""),
          UserId: String(row.Live_UserId ?? ""),
        }
      : null;

  return {
    RequestId: row.RequestId as number,
    RequestType: String(row.RequestType ?? ""),
    FeedId: (row.FeedId as number | null) ?? null,
    MedicineId: (row.MedicineId as number | null) ?? null,
    UserId: String(row.UserId ?? ""),
    LivestockId: (row.LivestockId as number | null) ?? null,
    Quantity: Number(row.Quantity ?? 0),
    Status: String(row.Status ?? ""),
    RequestDate: String(row.RequestDate ?? ""),
    User: buildPublicUser(row),
    Feed: feed,
    Medicine: medicine,
    Livestock: livestock,
  };
}
