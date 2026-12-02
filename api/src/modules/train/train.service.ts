import { trainCollection, type ITrain } from "./train.model.ts"

const loadAllTrains = async():Promise<ITrain[]>=>{
  const cursor = await trainCollection.find()
    return cursor.toArray() ;
}
export default {
    loadAllTrains
}
