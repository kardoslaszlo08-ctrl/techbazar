import React, { useState } from 'react'
import { CategContext } from '../context/CategContext'
import { useContext } from 'react'
import { UserContext } from '../context/UserContext'
import { CondContext } from '../context/CondContext'
import { useForm } from 'react-hook-form';
import { Navigate } from 'react-router'
import { addProduct } from '../api'
import { uploadImage, deleteImage } from '../cloudinaryUtils'
import { ImageUpload } from '../components/ImageUpload'
import Swal from 'sweetalert2'

export const AddProduct = () => {
  const { categories } = useContext(CategContext)
  const { conditions } = useContext(CondContext)
  const { user, isLoggedIn, loading } = useContext(UserContext)
  const { register, handleSubmit, formState: { errors }, reset } = useForm();
  const [images, setImages] = useState([])      
  const [sending, setSending] = useState(false)

  if (loading) return null
  if (!isLoggedIn) return <Navigate to="/" replace />

  const addNewProduct = async (data) => {
    const newProduct = { ...data, uid: user.uid, images: [] }
    setSending(true)
    try {
      if (images.length > 0) {
        const results = await Promise.allSettled(images.map(file => uploadImage(file)))
        const uploaded = results.filter(r => r.status === "fulfilled").map(r => r.value)

        if (uploaded.length !== images.length) {
          await Promise.allSettled(uploaded.map(r => deleteImage(r.public_id)))
          Swal.fire({ icon: "error", title: "Nem sikerült feltölteni az összes képet." })
          return
        }
        newProduct.images = uploaded.map(r => ({ url: r.url, public_id: r.public_id }))
      }

      await addProduct(newProduct)
      Swal.fire({
        icon: "success",
        title: "Sikeres hirdetésfeladás.",
        timer: 2000,
        timerProgressBar: true,
        showConfirmButton: false,
      })
      reset()
      setImages([])
    } catch (error) {
      console.log(error);
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Hirdetés feladása</h1>
      <form onSubmit={handleSubmit(addNewProduct)} className="bg-white rounded-xl shadow p-6 space-y-2">
        <fieldset className="fieldset">
          <label className="label" >Termék neve</label>
          <input type="text" {...register('product_name', { required: "A termék neve kötelező" })} className="input w-full" />
          {errors.product_name && <p className='text-sm text-error'>{errors.product_name.message}</p>}
        </fieldset>

        <fieldset className="fieldset">
          <label className="label" >Kategória *</label>
          <select className='select w-full' {...register('category_id', { required: "Válassz kategóriát!" })}>
            <option value="">Válassz kategóriát...</option>
            {categories && categories.map(obj => <option key={obj.id} value={obj.id}>{obj.name}</option>)}
          </select>
          {errors.category_id && <p className='text-sm text-error'>{errors.category_id.message}</p>}
        </fieldset>

        <fieldset className="fieldset">
          <label className="label" >Ár(Ft)</label>
          <input type="number" {...register('price', { required: "A termék árának megadása kötelező.", min: { value: 1, message: "Az ár legalább 1 Ft." } })} className="input w-full" />
          {errors.price && <p className='text-sm text-error'>{errors.price.message}</p>}
        </fieldset>

        <fieldset className="fieldset">
          <label className="label" >Állapot *</label>
          <select className='select w-full' {...register('condition_id', { required: "Add meg a termék állapotát!" })}>
            <option value="">Termék állapota...</option>
            {conditions && conditions.map(obj => <option key={obj.id} value={obj.id}>{obj.name}</option>)}
          </select>
          {errors.condition_id && <p className='text-sm text-error'>{errors.condition_id.message}</p>}
        </fieldset>

        <fieldset className="fieldset">
          <label className="label" >Termékleírás *</label>
          <textarea {...register('description', { required: "A termékleírás kötelező.", minLength: { value: 10, message: "Legalább 10 karaktert írj." } })} className="textarea w-full h-32" />
          {errors.description && <p className='text-sm text-error'>{errors.description.message}</p>}
        </fieldset>

        <fieldset className="fieldset">
          <label className="label" >Termékképek</label>
          <ImageUpload images={images} setImages={setImages} />
        </fieldset>

        <div className="flex justify-end gap-2 pt-4">
          <button type="button" className='btn btn-error btn-soft' onClick={() => { reset(); setImages([]) }}>Űrlap törlése</button>
          <button type="submit" className='btn btn-primary' disabled={sending}>
            {sending ? <span className="loading loading-spinner loading-sm"></span> : "Hirdetés közzététele"}
          </button>
        </div>
      </form>
    </div>
  )
}