import { ref } from 'vue'

const TIMEOUT_MS = 30000

export function useSubmitForm(endpoint = '/wp-json/contact/v1/send') {
  const loading = ref(false)
  const error = ref<string | null>(null)
  const success = ref(false)
  const progress = ref(0) // upload progress, 0-100

  // A non-empty list of File objects (an empty array is not a file field with files)
  const isFileList = (v: unknown): v is File[] =>
    Array.isArray(v) && v.length > 0 && v.every((f) => f instanceof File)

  /**
   * submitForm
   * @param formData - an object containing form fields. Files should be File or File[]
   */
  function submitForm(formData: Record<string, any>) {
    return new Promise<any>((resolve, reject) => {
      loading.value = true
      error.value = null
      success.value = false
      progress.value = 0

      const hasFiles = Object.values(formData).some((v) => v instanceof File || isFileList(v))

      let body: FormData | string

      if (hasFiles) {
        const multipart = new FormData()
        for (const key in formData) {
          const value = formData[key]
          if (value instanceof File) {
            multipart.append(key, value)
          } else if (isFileList(value)) {
            value.forEach((file) => multipart.append(key + '[]', file))
          } else if (Array.isArray(value)) {
            if (value.length) multipart.append(key, value.join(', '))
          } else {
            multipart.append(key, value ?? '')
          }
        }
        body = multipart
      } else {
        body = JSON.stringify(formData)
      }

      // Use XMLHttpRequest for upload progress
      const xhr = new XMLHttpRequest()
      xhr.open('POST', endpoint, true)
      xhr.timeout = TIMEOUT_MS

      if (!hasFiles) {
        xhr.setRequestHeader('Content-Type', 'application/json')
      }

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          progress.value = Math.round((event.loaded / event.total) * 100)
        }
      }

      // Never let a non-JSON response (PHP notice, proxy page) turn a received inquiry into an error
      const parseBody = () => {
        try {
          return JSON.parse(xhr.responseText)
        } catch {
          return null
        }
      }

      const fail = (message: string) => {
        loading.value = false
        error.value = message
        reject(new Error(message))
      }

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          loading.value = false
          success.value = true
          resolve(parseBody() ?? {})
        } else {
          fail(parseBody()?.message || 'Submission failed. Please try again or call us at 416-532-5250.')
        }
      }

      xhr.onerror = () => fail('Network error. Please check your connection and try again.')
      xhr.ontimeout = () => fail('The request timed out. Please try again or call us at 416-532-5250.')

      xhr.send(body)
    })
  }

  return {
    submitForm,
    loading,
    error,
    success,
    progress,
  }
}
