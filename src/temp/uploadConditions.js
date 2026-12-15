import { addDoc, collection } from "firebase/firestore";
import { conditions } from "./conditions";
import { db } from "../firebase";

export const uploadConditions = async () => {
    try {
        for (const condition of conditions) {
            await addDoc(collection(db, "conditions"),condition)
        }
        console.log("Állapotok feltöltve.");
    } catch (error) {
        console.log(error);
    }
}