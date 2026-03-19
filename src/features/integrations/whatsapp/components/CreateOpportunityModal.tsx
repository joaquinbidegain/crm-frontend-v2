import { useNavigate } from 'react-router-dom'
import { Modal } from '@/components/ui/Modal'
import { OpportunityForm } from '@/features/opportunities/components/OpportunityForm'
import { useCreateOpportunity } from '@/features/opportunities/hooks/useOpportunities'
import type { OpportunityRequest } from '@/types/opportunity'
import type { ConversationDTO } from '../types'

interface Props {
  open: boolean
  onClose: () => void
  conversation: ConversationDTO
}

export function CreateOpportunityModal({ open, onClose, conversation }: Props) {
  const navigate = useNavigate()
  const { mutate: createOpportunity, isPending } = useCreateOpportunity()

  function handleSubmit(data: OpportunityRequest) {
    createOpportunity(data, {
      onSuccess: (opp) => {
        onClose()
        navigate(`/opportunities/${opp.id}`)
      },
    })
  }

  const defaultTitle = conversation.name
    ? `Oportunidad con ${conversation.name}`
    : `Oportunidad ${conversation.externalId}`

  return (
    <Modal open={open} onClose={onClose} title="Nueva oportunidad desde chat">
      <OpportunityForm
        defaultValues={{
          title: defaultTitle,
          primaryContactId: conversation.crmContactId ?? undefined,
        }}
        onSubmit={handleSubmit}
        isLoading={isPending}
      />
    </Modal>
  )
}
