import React, { useContext, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useForm } from 'react-hook-form'
import { MdDeleteForever } from 'react-icons/md'
import Swal from 'sweetalert2'
import { CategContext } from '../context/CategContext'
import { CondContext } from '../context/CondContext'
import { UserContext } from '../context/UserContext'
import { getProductById, updateProduct } from '../api'
import { uploadImage, deleteImage } from '../cloudinaryUtils'
import { ImageUpload } from '../components/ImageUpload'

const MAX_IMAGES = 5

export const EditProduct = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { categories } = useContext(CategContext)
  const { conditions } = useContext(CondContext)
  const { user } = useContext(UserContext)
  const { register, handleSubmit, formState: { errors }, reset } = useForm()

  const [product, setProduct] = useState(undefined) // undefined: töltés, null: nem található
  const [existing, setExisting] = useState([])      // a megtartott, már feltöltött képek
  const [newImages, setNewImages] = useState([])    // az újonnan kiválasztott fájlok
  const [sending, setSending] = useState(false)

  // a termék betöltése:
  useEffect(() => {
    getProductById(id).then(p => {
      setProduct(p)
      setExisting(p?.images || [])
    })
  }, [id])

  // az űrlap kitöltése, miután a termék és a legördülők listái is megvannak:
  useEffect(() => {
    if (product && categories && conditions) {
      reset({
        product_name: product.product_name,
        category_id: product.category_id,
        price: product.price,
        condition_id: product.condition_id,
        description: product.description,
      })
    }
  }, [product, categories, conditions, reset])

  if (product === undefined) {
    return <div className="text-center p-8"><span className="loading loading-spinner text-primary"></span></div>
  }

  // csak a saját hirdetésed szerkeszthető:
  if (!product || product.uid !== user.uid) {
    return (
      <div className="max-w-2xl mx-auto p-4 text-center space-y-2">
        <p className="text-gray-600">A hirdetés nem található, vagy nem te adtad fel.</p>
        <Link to="/products" className="btn btn-primary btn-sm">Vissza a hirdetésekhez</Link>
      </div>
    )
  }

  const removeExisting = (public_id) => setExisting(existing.filter(img => img.public_id !== public_id))

  const saveProduct = async (data) => {
    setSending(true)
    try {
      // az eltávolított képek (ezeket mentés után töröljük a Cloudinaryból):
      const removed = (product.images || []).filter(
        img => !existing.some(e => e.public_id === img.public_id)
      )

      // az új képek feltöltése:
      let uploaded = []
      if (newImages.length > 0) {
        const results = await Promise.allSettled(newImages.map(file => uploadImage(file)))
        uploaded = results.filter(r => r.status === "fulfilled").map(r => r.value)

        if (uploaded.length !== newImages.length) {
          await Promise.allSettled(uploaded.map(r => deleteImage(r.public_id)))
          Swal.fire({ icon: "error", title: "Nem sikerült feltölteni az összes képet." })
          return
        }
      }

      const images = [
        ...existing,
        ...uploaded.map(r => ({ url: r.url, public_id: r.public_id }))
      ]

      await updateProduct(id, { ...data, images })

      // a régi képeket csak a sikeres mentés után töröljük:
      await Promise.allSettled(removed.map(img => deleteImage(img.public_id)))

      await Swal.fire({
        icon: "success",
        title: "A hirdetés módosítva.",
        timer: 2000,
        timerProgressBar: true,
        showConfirmButton: false,
      })
      navigate("/products")
    } catch (error) {
      console.log(error)
      Swal.fire({ icon: "error", title: "A módosítás nem sikerült." })
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Hirdetés szerkesztése</h1>
      <form onSubmit={handleSubmit(saveProduct)} className="bg-white rounded-xl shadow p-6 space-y-2">
        <fieldset className="fieldset">
          <label className="label">Termék neve</label>
          <input type="text" {...register('product_name', { required: "A termék neve kötelező" })} className="input w-full" />
          {errors.product_name && <p className='text-sm text-error'>{errors.product_name.message}</p>}
        </fieldset>

        <fieldset className="fieldset">
          <label className="label">Kategória *</label>
          <select className='select w-full' {...register('category_id', { required: "Válassz kategóriát!" })}>
            <option value="">Válassz kategóriát...</option>
            {categories && categories.map(obj => <option key={obj.id} value={obj.id}>{obj.name}</option>)}
          </select>
          {errors.category_id && <p className='text-sm text-error'>{errors.category_id.message}</p>}
        </fieldset>

        <fieldset className="fieldset">
          <label className="label">Ár(Ft)</label>
          <input type="number" {...register('price', { required: "A termék árának megadása kötelező.", min: { value: 1, message: "Az ár legalább 1 Ft." } })} className="input w-full" />
          {errors.price && <p className='text-sm text-error'>{errors.price.message}</p>}
        </fieldset>

        <fieldset className="fieldset">
          <label className="label">Állapot *</label>
          <select className='select w-full' {...register('condition_id', { required: "Add meg a termék állapotát!" })}>
            <option value="">Termék állapota...</option>
            {conditions && conditions.map(obj => <option key={obj.id} value={obj.id}>{obj.name}</option>)}
          </select>
          {errors.condition_id && <p className='text-sm text-error'>{errors.condition_id.message}</p>}
        </fieldset>

        <fieldset className="fieldset">
          <label className="label">Termékleírás *</label>
          <textarea {...register('description', { required: "A termékleírás kötelező.", minLength: { value: 10, message: "Legalább 10 karaktert írj." } })} className="textarea w-full h-32" />
          {errors.description && <p className='text-sm text-error'>{errors.description.message}</p>}
        </fieldset>

        <fieldset className="fieldset">
          <label className="label">Jelenlegi képek</label>
          {existing.length === 0 ? (
            <p className="text-sm text-gray-500">Nincs feltöltött kép.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {existing.map(img => (
                <div key={img.public_id} className="relative">
                  <img src={img.url} alt="" className="w-full h-28 object-cover rounded-lg" />
                  <button
                    type="button"
                    onClick={() => removeExisting(img.public_id)}
                    className="btn btn-circle btn-xs btn-error absolute top-1 right-1"
                  >
                    <MdDeleteForever />
                  </button>
                </div>
              ))}
            </div>
          )}
        </fieldset>

        <fieldset className="fieldset">
          <label className="label">Új képek hozzáadása</label>
          <ImageUpload images={newImages} setImages={setNewImages} max={MAX_IMAGES - existing.length} />
        </fieldset>

        <div className="flex justify-end gap-2 pt-4">
          <Link to="/products" className='btn btn-ghost'>Mégse</Link>
          <button type="submit" className='btn btn-primary' disabled={sending}>
            {sending ? <span className="loading loading-spinner loading-sm"></span> : "Módosítások mentése"}
          </button>
        </div>
      </form>
    </div>
  )
}