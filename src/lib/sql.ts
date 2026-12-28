export const USER_SELECT = `
  u.Id AS User_Id,
  u.Name AS User_Name,
  u.UserName AS User_UserName,
  u.Email AS User_Email,
  u.PhoneNumber AS User_PhoneNumber,
  u.UserRole AS User_UserRole
`;

export const REQUEST_SELECT = `
  r.RequestId, r.RequestType, r.FeedId, r.MedicineId, r.UserId, r.LivestockId,
  r.Quantity, r.Status, r.RequestDate,
  ${USER_SELECT},
  f.FeedId AS Feed_FeedId, f.FeedName AS Feed_FeedName, f.Type AS Feed_Type,
  f.Description AS Feed_Description, f.Quantity AS Feed_Quantity, f.Unit AS Feed_Unit,
  f.PricePerUnit AS Feed_PricePerUnit, f.Image AS Feed_Image, f.UserId AS Feed_UserId,
  m.MedicineId AS Med_MedicineId, m.MedicineName AS Med_MedicineName, m.Brand AS Med_Brand,
  m.Category AS Med_Category, m.Description AS Med_Description, m.Quantity AS Med_Quantity,
  m.Unit AS Med_Unit, m.PricePerUnit AS Med_PricePerUnit, m.Image AS Med_Image, m.UserId AS Med_UserId,
  l.LivestockId AS Live_LivestockId, l.Name AS Live_Name, l.Species AS Live_Species,
  l.Age AS Live_Age, l.Breed AS Live_Breed, l.HealthCondition AS Live_HealthCondition,
  l.Location AS Live_Location, l.VaccinationStatus AS Live_VaccinationStatus, l.UserId AS Live_UserId
`;

export const REQUEST_JOINS = `
  FROM Requests r
  LEFT JOIN Users u ON r.UserId = u.Id
  LEFT JOIN Feeds f ON r.FeedId = f.FeedId
  LEFT JOIN Medicines m ON r.MedicineId = m.MedicineId
  LEFT JOIN Livestocks l ON r.LivestockId = l.LivestockId
`;
