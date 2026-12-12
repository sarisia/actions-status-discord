import { endGroup, startGroup, setOutput } from '@actions/core'
import axios from 'axios'
import { getDiscordPayload } from './discord'
import { getInputs } from './input'
import { getSlackPayload } from './slack'
import { logError, logInfo } from './utils'

export async function run() {
    try {
        logInfo('Getting inputs...')
        const inputs = getInputs()

        logInfo('Generating payload...')
        const payload = getDiscordPayload(inputs)
        const payloadStr = JSON.stringify(payload, null, 2)
        startGroup('Dump Discord payload (You can access the payload as `${{ steps.<step_id>.outputs.payload }}` in latter steps)')
        logInfo(payloadStr)
        endGroup()
        setOutput('payload', payloadStr)

        const slackPayloadStr = JSON.stringify(getSlackPayload(inputs), null, 2)
        startGroup('Dump Slack payload (You can access the payload as `${{ steps.<step_id>.outputs.slack_payload }}` in latter steps)')
        logInfo(slackPayloadStr)
        endGroup()
        setOutput('slack_payload', slackPayloadStr)

        logInfo(`Triggering ${inputs.webhooks.length} webhook${inputs.webhooks.length > 1 ? 's' : ''}...`)
        await Promise.all(inputs.webhooks.map(w => wrapWebhook(w.trim(), payload)))
    } catch (e: any) {
        logError(`Unexpected failure: ${e} (${e.message})`)
    }
}

function wrapWebhook(webhook: string, payload: Object): Promise<void> {
    return async function () {
        try {
            await axios.post(webhook, payload)
        } catch (e: any) {
            if (e.response) {
                logError(`Webhook response: ${e.response.status}: ${JSON.stringify(e.response.data)}`)
            } else {
                logError(e)
            }
        }
    }()
}
