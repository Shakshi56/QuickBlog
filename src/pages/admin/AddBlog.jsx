import React, { useEffect, useRef, useState } from 'react'
import { assets, blogCategories } from '../../assets/assets'
import Quill from 'quill'
import { useAppContext } from '../../context/AppContext'
import toast from 'react-hot-toast'
import { parse } from 'marked'

const AddBlog = () => {

  const { axios } = useAppContext()

  const editorRef = useRef(null)
  const quillRef = useRef(null)

  const [image, setImage] = useState(null)
  const [title, setTitle] = useState('')
  const [subTitle, setSubTitle] = useState('')
  const [category, setCategory] = useState('Startup')
  const [isPublished, setIsPublished] = useState(false)

  const [loading, setLoading] = useState(false)
  const [isAdding, setIsAdding] = useState(false)


  useEffect(() => {
    if (!quillRef.current && editorRef.current) {
      quillRef.current = new Quill(editorRef.current, {
        theme: 'snow',
        placeholder: 'Write your blog here...'
      })
    }
  }, [])

  
  const generateContent = async () => {
    if (!title) {
      return toast.error('Please enter blog title')
    }

    try {
      setLoading(true)

      const { data } = await axios.post('/api/blog/generate', {
        prompt: title
      })

      if (data.success) {
        quillRef.current.root.innerHTML = parse(data.content)
      } else {
        toast.error(data.message)
      }

    } catch (error) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }


  const onSubmitHandler = async (e) => {
    e.preventDefault()

    if (!image) {
      return toast.error('Please upload thumbnail image')
    }

    if (!quillRef.current?.root?.innerHTML) {
      return toast.error('Blog description is required')
    }

    try {
      setIsAdding(true)

      const blog = {
        title,
        subTitle,
        description: quillRef.current.root.innerHTML,
        category,
        isPublished
      }

      const formData = new FormData()
      formData.append('blog', JSON.stringify(blog))
      formData.append('image', image)

      const { data } = await axios.post('/api/blog/add-blog', formData)

      if (data.success) {
        toast.success(data.message)

        // reset form
        setImage(null)
        setTitle('')
        setSubTitle('')
        setCategory('Startup')
        setIsPublished(false)
        quillRef.current.root.innerHTML = ''
      } else {
        toast.error(data.message)
      }

    } catch (error) {
      toast.error(error.message)
    } finally {
      setIsAdding(false)
    }
  }

  
  return (
    <form
      onSubmit={onSubmitHandler}
      className="flex-1 bg-blue-50/50 text-gray-600 h-full overflow-scroll"
    >
      <div className="bg-white w-full max-w-3xl p-4 md:p-10 sm:m-10 shadow rounded">

        {/* Thumbnail */}
        <p>Upload thumbnail</p>
        <label htmlFor="image">
          <img
            src={image ? URL.createObjectURL(image) : assets.upload_area}
            alt="upload"
            className="mt-2 h-16 rounded cursor-pointer"
          />
          <input
            type="file"
            id="image"
            hidden
            accept="image/*"
            onChange={(e) => setImage(e.target.files[0])}
          />
        </label>

        {/* Title */}
        <p className="mt-4">Blog Title</p>
        <input
          type="text"
          placeholder="Type here"
          required
          className="w-full max-w-lg mt-2 p-2 border border-gray-300 rounded outline-none"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        {/* Subtitle */}
        <p className="mt-4">Sub Title</p>
        <input
          type="text"
          placeholder="Type here"
          required
          className="w-full max-w-lg mt-2 p-2 border border-gray-300 rounded outline-none"
          value={subTitle}
          onChange={(e) => setSubTitle(e.target.value)}
        />

        {/* Description */}
        <p className="mt-4">Blog Description</p>
        <div className="max-w-lg relative">
          <div
            ref={editorRef}
            className="h-64 border border-gray-300 rounded"
          ></div>

          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/10">
              <div className="w-8 h-8 rounded-full border-2 border-t-black animate-spin"></div>
            </div>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={generateContent}
            className="absolute bottom-2 right-2 text-xs text-white bg-black/70 px-4 py-1.5 rounded hover:underline"
          >
            Generate With AI
          </button>
        </div>

        {/* Category */}
        <p className="mt-6">Blog Category</p>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="mt-2 px-3 py-2 border border-gray-300 rounded w-full max-w-lg outline-none"
        >
          {blogCategories.map((item, index) => (
            <option key={index} value={item}>
              {item}
            </option>
          ))}
        </select>

        {/* Publish */}
        <div className="flex items-center gap-2 mt-4">
          <p>Publish Now</p>
          <input
            type="checkbox"
            checked={isPublished}
            className="scale-125 cursor-pointer"
            onChange={(e) => setIsPublished(e.target.checked)}
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isAdding}
          className="mt-8 w-48 bg-primary text-white font-medium rounded text-sm py-2 hover:bg-primary/90"
        >
          {isAdding ? 'Adding Blog...' : 'Add Blog'}
        </button>
      </div>
    </form>
  )
}

export default AddBlog


