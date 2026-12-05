import type { ObjectId } from "mongodb";

export interface IMoney {
  amountMinor: number;
  currency: "BDT";
}

export interface ITrain {
  _id: ObjectId | string;
  name: string;
  number: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  timezone: "Asia/Dhaka";
  fare: IMoney;
  capacity: 100;
  confirmedCount: number;
  createdBy?: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export type TrainEditableFields = Pick<
  ITrain,
  | "name"
  | "number"
  | "origin"
  | "destination"
  | "departureTime"
  | "arrivalTime"
  | "fare"
>;

export type NewTrain = Omit<
  ITrain,
  "_id" | "createdBy" | "createdAt" | "updatedAt"
> & {
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
};
