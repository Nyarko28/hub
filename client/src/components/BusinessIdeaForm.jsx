import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { motion } from 'framer-motion'
import { 
  Upload, 
  X, 
  Plus, 
  DollarSign, 
  MapPin, 
  Tag,
  AlertCircle,
  CheckCircle
} from 'lucide-react'
import { businessIdeasAPI } from '../services/api'
import toast from 'react-hot-toast'

const BusinessIdeaForm = ({ onSuccess, onCancel, editData = null }) => {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [tags, setTags] = useState(editData?.tags || [])
  const [newTag, setNewTag] = useState('')
  const [uploadedImages, setUploadedImages] = useState(editData?.images || [])

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue
  } = useForm({
    defaultValues: editData || {
      title: '',
      description: '',
      problem_statement: '',
      solution: '',
      target_market: '',
      business_model: '',
      funding_goal: '',
      category: '',
      location: ''
    }
  })

  const categories = [
    { value: 'technology', label: 'Technology' },
    { value: 'agriculture', label: 'Agriculture' },
    { value: 'e-commerce', label: 'E-commerce' },
    { value: 'healthcare', label: 'Healthcare' },
    { value: 'education', label: 'Education' },
    { value: 'finance', label: 'Finance' },
    { value: 'manufacturing', label: 'Manufacturing' },
    { value: 'services', label: 'Services' },
    { value: 'food_beverage', label: 'Food & Beverage' },
    { value: 'fashion', label: 'Fashion' },
    { value: 'real_estate', label: 'Real Estate' },
    { value: 'transportation', label: 'Transportation' },
    { value: 'other', label: 'Other' }
  ]

  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()])
      setNewTag('')
    }
  }

  const removeTag = (tagToRemove) => {
    setTags(tags.filter(tag => tag !== tagToRemove))
  }

  const handleImageUpload = (event) => {
    const files = Array.from(event.target.files)
    // In a real implementation, you would upload to a cloud service
    const newImages = files.map(file => URL.createObjectURL(file))
    setUploadedImages([...uploadedImages, ...newImages])
  }

  const removeImage = (index) => {
    setUploadedImages(uploadedImages.filter((_, i) => i !== index))
  }

  const onSubmit = async (data) => {
    setIsSubmitting(true)
    try {
      const ideaData = {
        ...data,
        funding_goal: parseFloat(data.funding_goal),
        tags,
        images: uploadedImages
      }

      let result
      if (editData) {
        result = await businessIdeasAPI.updateIdea(editData.id, ideaData)
      } else {
        result = await businessIdeasAPI.createIdea(ideaData)
      }

      if (result.data.success) {
        toast.success(editData ? 'Idea updated successfully!' : 'Idea submitted successfully!')
        onSuccess?.(result.data.data.idea)
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit idea')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto bg-white rounded-lg shadow-sm border border-gray-200 p-6"
    >
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">
          {editData ? 'Edit Business Idea' : 'Submit Your Business Idea'}
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          {editData ? 'Update your business idea details' : 'Share your innovative business concept with the community'}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Basic Information</h3>
          
          <div>
            <label className="label">Idea Title *</label>
            <input
              {...register('title', {
                required: 'Title is required',
                minLength: { value: 5, message: 'Title must be at least 5 characters' },
                maxLength: { value: 100, message: 'Title must be less than 100 characters' }
              })}
              type="text"
              className="input mt-1"
              placeholder="Enter a compelling title for your business idea"
            />
            {errors.title && (
              <p className="mt-1 text-sm text-red-600 flex items-center">
                <AlertCircle className="h-4 w-4 mr-1" />
                {errors.title.message}
              </p>
            )}
          </div>

          <div>
            <label className="label">Description *</label>
            <textarea
              {...register('description', {
                required: 'Description is required',
                minLength: { value: 50, message: 'Description must be at least 50 characters' },
                maxLength: { value: 2000, message: 'Description must be less than 2000 characters' }
              })}
              rows={4}
              className="input mt-1"
              placeholder="Describe your business idea in detail..."
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600 flex items-center">
                <AlertCircle className="h-4 w-4 mr-1" />
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Category *</label>
              <select
                {...register('category', { required: 'Category is required' })}
                className="input mt-1"
              >
                <option value="">Select a category</option>
                {categories.map(category => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="mt-1 text-sm text-red-600 flex items-center">
                  <AlertCircle className="h-4 w-4 mr-1" />
                  {errors.category.message}
                </p>
              )}
            </div>

            <div>
              <label className="label">Location</label>
              <div className="mt-1 relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  {...register('location')}
                  type="text"
                  className="input pl-10"
                  placeholder="City, Country"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Business Details */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Business Details</h3>
          
          <div>
            <label className="label">Problem Statement</label>
            <textarea
              {...register('problem_statement')}
              rows={3}
              className="input mt-1"
              placeholder="What problem does your business solve?"
            />
          </div>

          <div>
            <label className="label">Solution</label>
            <textarea
              {...register('solution')}
              rows={3}
              className="input mt-1"
              placeholder="How does your business solve this problem?"
            />
          </div>

          <div>
            <label className="label">Target Market</label>
            <textarea
              {...register('target_market')}
              rows={3}
              className="input mt-1"
              placeholder="Who are your target customers?"
            />
          </div>

          <div>
            <label className="label">Business Model</label>
            <textarea
              {...register('business_model')}
              rows={3}
              className="input mt-1"
              placeholder="How will your business make money?"
            />
          </div>
        </div>

        {/* Funding */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Funding Information</h3>
          
          <div>
            <label className="label">Funding Goal *</label>
            <div className="mt-1 relative">
              <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                {...register('funding_goal', {
                  required: 'Funding goal is required',
                  min: { value: 1000, message: 'Minimum funding goal is $1,000' }
                })}
                type="number"
                step="100"
                min="1000"
                className="input pl-10"
                placeholder="50000"
              />
            </div>
            {errors.funding_goal && (
              <p className="mt-1 text-sm text-red-600 flex items-center">
                <AlertCircle className="h-4 w-4 mr-1" />
                {errors.funding_goal.message}
              </p>
            )}
          </div>
        </div>

        {/* Tags */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Tags</h3>
          
          <div className="flex flex-wrap gap-2 mb-3">
            {tags.map((tag, index) => (
              <span
                key={index}
                className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary-100 text-primary-800"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="ml-2 text-primary-600 hover:text-primary-800"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                className="input pl-10"
                placeholder="Add a tag..."
              />
            </div>
            <button
              type="button"
              onClick={addTag}
              className="btn btn-outline btn-md"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Images */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Images</h3>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {uploadedImages.map((image, index) => (
              <div key={index} className="relative group">
                <img
                  src={image}
                  alt={`Upload ${index + 1}`}
                  className="w-full h-24 object-cover rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
            
            <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
              <Upload className="h-6 w-6 text-gray-400" />
              <span className="text-sm text-gray-500">Upload</span>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Submit Buttons */}
        <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
          <button
            type="button"
            onClick={onCancel}
            className="btn btn-outline btn-md"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-primary btn-md"
          >
            {isSubmitting ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                {editData ? 'Update Idea' : 'Submit Idea'}
              </>
            )}
          </button>
        </div>
      </form>
    </motion.div>
  )
}

export default BusinessIdeaForm
