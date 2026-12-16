import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, onSnapshot, query, serverTimestamp, setDoc, updateDoc, where } from "firebase/firestore"
import { db } from "./firebase"
import { deleteImage } from "./cloudinaryUtils"
import emailjs from "@emailjs/browser"

//új avatar mentése, a régi kép törlése:
export const updateAvatar = async (uid, public_id) => {
    try {
        const docRef = doc(db, "avatars", uid)
        const docSnap = await getDoc(docRef)
        if (!docSnap.exists()) {
            await setDoc(docRef, { uid, public_id })
        } else {
            const oldPublicId = docSnap.data().public_id
            await updateDoc(docRef, { public_id })
            await deleteImage(oldPublicId)
        }
    } catch (error) {
        console.log("Avatar frissítési hiba:", error);
        throw error
    }
}

//avatar törlése (fiók törlésekor):
export const deleteAvatar = async (uid) => {
    try {
        const docRef = doc(db, "avatars", uid)
        const docSnap = await getDoc(docRef)
        if (docSnap.exists()) {
            const publicId = docSnap.data().public_id
            await deleteDoc(docRef)
            await deleteImage(publicId)
        }
    } catch (error) {
        console.log("Avatar törlési hiba:", error);
        throw error
    }
}

export const getCategories = async () => {
    try {
        const result = await getDocs(collection(db, "categories"))
        if (!result.empty) {
            const categList = result.docs.map(doc => ({ id: doc.id, ...doc.data() }))
            return categList
        }
    } catch (error) {
        console.log(error.code);
        console.log(error.message);
    }
}

export const getConditions = async () => {
    try {
        const result = await getDocs(collection(db, "conditions"))
        if (!result.empty) {
            const condList = result.docs.map(doc => ({ id: doc.id, ...doc.data() }))
            return condList
        }
    } catch (error) {
        console.log(error.code);
        console.log(error.message);
    }
}

export const saveUser = async (user) => {
    try {
        const userRef = doc(db, "users", user.uid)
        const userDoc = await getDoc(userRef)
        if (!userDoc.exists()) {
            await setDoc(userRef, {
                name: user.displayName,
                email: user.email,
                photo: user.photoURL,
                role: "user",
                createdAt: serverTimestamp()
            });

        }
        return true

    } catch (error) {
        console.log(error.message);
        return false
    }
}

export const addProduct = async (product) => {
    try {
        const docRef = await addDoc(collection(db, "products"), { ...product, createdAt: serverTimestamp() })
        return docRef
    } catch (error) {
        console.log(error.message);
    }
}

//termékek valós idejű figyelése, es kategoria szures
export const getProductsRealtime = (callback, filter = {}) => {
    let productsQuery = collection(db, "products")

    if (filter.categoryId) {
        productsQuery = query(productsQuery, where("category_id", "==", filter.categoryId))
    }

    return onSnapshot(productsQuery, (snapshot) => {
        const productList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
        callback(productList)
    })
}
//felhasználó (eladó) adatainak lekérése:
export const getUserById = async (uid) => {
    try {
        const snap = await getDoc(doc(db, "users", uid))
        return snap.exists() ? { id: snap.id, ...snap.data() } : null
    } catch (error) {
        console.log(error.message)
        return null
    }
}
//üzenet küldése a hirdetőnek (EmailJS):
export const sendMessage = async ({ to, fromName, fromEmail, productName, message }) => {
    return emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        {
            to_email: to,
            from_name: fromName || "Valaki",
            from_email: fromEmail,
            reply_to: fromEmail,
            product_name: productName,
            message,
        },
        { publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY }
    )
}
//egy termék lekérése azonosító alapján:
export const getProductById = async (id) => {
    try {
        const snap = await getDoc(doc(db, "products", id))
        return snap.exists() ? { id: snap.id, ...snap.data() } : null
    } catch (error) {
        console.log(error.message)
        return null
    }
}

//termék módosítása (hibát dob, hogy a hívó tudja, sikerült-e):
export const updateProduct = async (id, data) => {
    await updateDoc(doc(db, "products", id), { ...data, updatedAt: serverTimestamp() })
}
//a bejelentkezett felhasználó saját hirdetései, valós időben:
export const getMyProductsRealtime = (uid, callback) => {
    const myQuery = query(collection(db, "products"), where("uid", "==", uid))
    return onSnapshot(myQuery, (snapshot) => {
        const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
        callback(list)
    })
}

//hirdetés törlése a képeivel együtt (hibát dob, ha a dokumentum törlése nem sikerül):
export const deleteProduct = async (product) => {
    await deleteDoc(doc(db, "products", product.id))
    //a képeket csak a sikeres törlés után távolítjuk el a Cloudinaryból:
    await Promise.allSettled((product.images || []).map(img => deleteImage(img.public_id)))
}