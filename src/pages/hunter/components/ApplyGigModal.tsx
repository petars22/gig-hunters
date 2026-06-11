import { useState } from 'react'
import { Button, Input, Modal, Upload, message as antdMessage } from 'antd'
import type { UploadFile } from 'antd'
import { isAxiosError } from 'axios'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPaperPlane, faPaperclip } from '@fortawesome/free-solid-svg-icons'

import { gigService, type Gig } from '@/services/gigService'

interface ApplyGigModalProps {
  gig: Gig | null
  open: boolean
  onClose: () => void
  onApplied?: (gigId: string) => void
}

const MAX_CV_MB = 10

export default function ApplyGigModal({
  gig,
  open,
  onClose,
  onApplied,
}: ApplyGigModalProps) {
  const [text, setText] = useState('')
  const [fileList, setFileList] = useState<UploadFile[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const reset = () => {
    setText('')
    setFileList([])
    setError(null)
    setSubmitting(false)
  }

  const handleClose = () => {
    if (submitting) return
    reset()
    onClose()
  }

  const handleSubmit = async () => {
    if (!gig) return
    if (text.trim().length < 10) {
      setError('Please write at least 10 characters.')
      return
    }

    const cv = fileList[0]?.originFileObj as File | undefined

    try {
      setSubmitting(true)
      setError(null)
      await gigService.apply(gig.id, text.trim(), cv)
      antdMessage.success('Application sent')
      onApplied?.(gig.id)
      reset()
      onClose()
    } catch (err) {
      if (isAxiosError(err)) {
        setError(err.response?.data?.message ?? 'Failed to send application')
      } else {
        throw err
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      title={gig ? `Apply to “${gig.title}”` : 'Apply'}
      open={open}
      onCancel={handleClose}
      footer={null}
      destroyOnClose
      width={560}
    >
      <div className="flex flex-col gap-4 mt-2">
        <div>
          <label className="text-sm font-medium text-slate-700">
            Your message
          </label>
          <Input.TextArea
            rows={5}
            placeholder="Introduce yourself, explain why you're a great fit…"
            value={text}
            onChange={e => setText(e.target.value)}
            maxLength={2000}
            showCount
            status={error && text.trim().length < 10 ? 'error' : ''}
          />
        </div>

        <div>
          <label className="text-sm font-medium text-slate-700">
            CV / Resume (optional)
          </label>
          <Upload
            beforeUpload={file => {
              const validType = /\.(pdf|docx?|)$/i.test(file.name)
              const validSize = file.size / 1024 / 1024 < MAX_CV_MB
              if (!validType) {
                antdMessage.error('CV must be a PDF, DOC or DOCX file')
                return Upload.LIST_IGNORE
              }
              if (!validSize) {
                antdMessage.error(`CV must be smaller than ${MAX_CV_MB} MB`)
                return Upload.LIST_IGNORE
              }
              return false // prevent auto-upload; keep file in list
            }}
            fileList={fileList}
            onChange={({ fileList: list }) => setFileList(list.slice(-1))}
            maxCount={1}
            accept=".pdf,.doc,.docx"
          >
            <Button icon={<FontAwesomeIcon icon={faPaperclip} />}>
              Attach CV
            </Button>
          </Upload>
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <div className="flex justify-end gap-2 pt-1">
          <Button onClick={handleClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="primary"
            loading={submitting}
            onClick={handleSubmit}
            icon={<FontAwesomeIcon icon={faPaperPlane} />}
          >
            Send application
          </Button>
        </div>
      </div>
    </Modal>
  )
}
