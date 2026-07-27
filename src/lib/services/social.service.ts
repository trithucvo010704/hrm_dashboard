import { fetchAgentData, fetchData } from '../api';
import { InteractionMessage, PostRequest, PostResult, SocialInteraction } from '../types/social';

export class SocialService {
  static getInteractions(params: { jobId?: string; page?: number; size?: number } = {}) {
    const query = new URLSearchParams({
      page: String(params.page ?? 0),
      size: String(params.size ?? 20),
    });
    if (params.jobId) query.set('jobId', params.jobId);
    // This endpoint is under /api/agent/** but returns BaseResponse, not AgentResponse.
    return fetchData<SocialInteraction[]>(`/api/agent/social/interactions?${query.toString()}`);
  }

  static async getAllInteractions(params: { jobId?: string; size?: number } = {}) {
    const size = params.size ?? 20;
    const interactions: SocialInteraction[] = [];
    const seenIds = new Set<string>();
    let page = 0;

    while (true) {
      const batch = await this.getInteractions({ jobId: params.jobId, page, size });
      let added = 0;
      for (const interaction of batch) {
        if (seenIds.has(interaction.id)) continue;
        seenIds.add(interaction.id);
        interactions.push(interaction);
        added += 1;
      }
      if (batch.length < size || added === 0) return interactions;
      page += 1;
    }
  }

  static getInteractionMessages(interactionId: string) {
    return fetchData<InteractionMessage[]>(`/api/agent/social/interactions/${encodeURIComponent(interactionId)}/messages`);
  }

  static replyToInteraction(interactionId: string, content: string, clientRequestId: string) {
    return fetchData<InteractionMessage>(`/api/agent/social/interactions/${encodeURIComponent(interactionId)}/replies`, {
      method: 'POST',
      body: JSON.stringify({ content, clientRequestId }),
    });
  }

  static retryInteractionReply(interactionId: string, messageId: string) {
    return fetchData<InteractionMessage>(
      `/api/agent/social/interactions/${encodeURIComponent(interactionId)}/messages/${encodeURIComponent(messageId)}/retry`,
      { method: 'POST' },
    );
  }

  static refreshApplicationReply(interactionId: string) {
    return fetchData<string>(
      `/api/agent/social/interactions/${encodeURIComponent(interactionId)}/application-reply/refresh`,
      { method: 'POST' },
    );
  }

  static previewPost(request: PostRequest) {
    return fetchAgentData<PostResult>('/api/agent/social/preview', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  static optimizePost(request: PostRequest) {
    return fetchAgentData<PostResult>('/api/agent/social/optimize', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  static post(request: PostRequest) {
    return fetchAgentData<PostResult>('/api/agent/social/post', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }
}
