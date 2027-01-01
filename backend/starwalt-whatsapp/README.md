# STARWALT WhatsApp agent
Owner workspace: https://starwalt.github.io/owner-workspace/#whatsapp-inbox
Webhook: https://tjivkxeqtlpjtngvttfo.supabase.co/functions/v1/starwalt-whatsapp-agent

The schema and Edge Function are deployed in the existing STARWALT Business project. Signed text messages are classified into English/Tamil service intents and saved with an editable proposed reply. Non-text messages are referred to support. Duplicate message IDs are ignored. The dashboard uses existing owner authorization. Approve does not send; a separate confirmation is required. The CRM imports a non-sensitive alias only; consent to marketing/follow-up is not assumed. Test enquiries cannot send externally.

## Activate only with owner approval
1. In Meta for Developers create or select the authorized Business app, add WhatsApp, and confirm the desired WhatsApp business number (existing website link is not proof of API registration). Do not migrate or disconnect an existing number without owner confirmation. Start with Meta test number and approved test recipients.
2. In Supabase Edge Function secrets configure META_APP_SECRET, META_VERIFY_TOKEN (strong random value), META_PHONE_NUMBER_ID; keep secrets out of Git, website, and chat. Configure Meta webhook URL above, verification token, subscribe to messages. Verify test inbound receipt.
3. After explicit approval of potential Meta fees and live replies, configure META_ACCESS_TOKEN and META_GRAPH_VERSION (supported version from app dashboard) and STARWALT_WA_SEND_ENABLED=true. Send only an individually approved latest inbound conversation reply within 24 hours, with no opt-out record. No templates, bulk marketing, unsolicited outreach, or automatic follow-ups are implemented. Keep flag absent/false to stop sends. If delivery is ambiguous, reconcile in Meta; never auto-retry. Meta message ID means accepted by API, not confirmed delivery/read.
4. Optional AI: after approval of provider quota/charges, set GEMINI_API_KEY, GEMINI_MODEL (available model from Google account), STARWALT_AI_ENABLED=true. The owner must press Generate AI draft; only a service category and language are provided to Gemini, not customer text or phone. Always review output. Default is deterministic bilingual drafting; it does not understand arbitrary context. Support and opt-outs are never sent to AI.
5. Test until satisfied on Meta test account before approving real recipients. Remove flags to disable integrations. Existing GitHub Pages hosting retained; no new billing plan enabled.

## Data
Restricted inbox stores actual phone and messages; it is access-controlled, not encrypted by the browser vault. Review retention regularly; redaction retains minimal sender/routing ID to prevent replay and preserve opt-out. No automatic retention or opt-out reversal yet. Confirm privacy and retention policies before production. No schema changes to other applications. Test with fictional content only.
