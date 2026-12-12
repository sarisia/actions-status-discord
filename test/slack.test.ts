import { jest } from '@jest/globals'
import * as constants from '../src/constants'
import { Inputs } from '../src/input'
import push_tag from './payload/push_tag.json' with { type: 'json' }

jest.unstable_mockModule('@actions/github', () => {
    return {
        context: {
            payload: push_tag,

            eventName: 'push',
            sha: '6113728f27ae82c7b1a177c8d03f9e96e0adf246',
            ref: 'refs/tags/simple-tag',
            workflow: 'push-ci',
            actor: 'Codertocat',
            runId: 123123,
            serverUrl: "https://githubactions.serverurl.example.com",

            repo: {
                owner: 'Codertocat',
                repo: 'Hello-World'
            },

        }
    }
})

const formatEvent = jest.fn().mockReturnValue("mocked format event")
jest.unstable_mockModule('../src/format', () => ({ formatEvent }))

const { getSlackPayload } = await import('../src/slack')

describe('getSlackPayload(Inputs)', () => {
    const baseInputs: Inputs = {
        nocontext: false,
        noprefix: false,
        notimestamp: false,
        webhooks: ['https://webhook.invalid'],
        status: 'success',
        description: '',
        content: '',
        title: '',
        image: '',
        color: undefined,
        url: '',
        username: '',
        avatar_url: '',
        ack_no_webhook: false
    }

    const contextBlocks = [
        {
            type: 'section',
            fields: [
                { type: 'mrkdwn', text: '*Repository*\n<https://githubactions.serverurl.example.com/Codertocat/Hello-World|Codertocat/Hello-World>' },
                { type: 'mrkdwn', text: '*Ref*\nrefs/tags/simple-tag' },
            ]
        },
        { type: 'markdown', text: '**Event - push**\nmocked format event' },
        {
            type: 'section',
            fields: [
                { type: 'mrkdwn', text: '*Triggered by*\nCodertocat' },
                { type: 'mrkdwn', text: '*Workflow*\n<https://githubactions.serverurl.example.com/Codertocat/Hello-World/actions/runs/123123|push-ci>' },
            ]
        },
    ]

    const timestampBlock = {
        type: 'context',
        elements: [{ type: 'mrkdwn', text: expect.stringMatching(/^<!date\^\d+\^\{date_short_pretty\} at \{time\}\|.+>$/) }]
    }

    test("default", () => {
        const want = {
            attachments: [{
                color: '#28a745',
                fallback: 'Success',
                blocks: [
                    { type: 'markdown', text: '**Success**' },
                    ...contextBlocks,
                    timestampBlock,
                ]
            }]
        }
        expect(getSlackPayload(baseInputs)).toStrictEqual(want)
        expect(formatEvent).toHaveBeenCalledWith('push', push_tag)
    })

    test("nodetail with notimestamp", () => {
        const inputs: Inputs = {
            ...baseInputs,
            nocontext: true,
            noprefix: true,
            notimestamp: true,
        }
        const want = {
            attachments: [{
                color: '#28a745',
                fallback: 'Success',
            }]
        }
        expect(getSlackPayload(inputs)).toStrictEqual(want)
    })

    test("all options", () => {
        const inputs: Inputs = {
            ...baseInputs,
            status: 'failure',
            title: 'build & test',
            url: 'https://example.com',
            description: 'Click [here](https://example.com) for **details**',
            image: 'https://example.com/image.png',
            content: 'Hey <@U012AB3CD>',
            username: 'jest test',
            avatar_url: 'https://avatar.invalid',
            notimestamp: true,
        }
        const want = {
            text: 'Hey <@U012AB3CD>',
            blocks: [{ type: 'markdown', text: 'Hey <@U012AB3CD>' }],
            username: 'jest test',
            icon_url: 'https://avatar.invalid',
            attachments: [{
                color: '#cb2431',
                fallback: 'Failure: build & test',
                blocks: [
                    { type: 'markdown', text: '**[Failure: build & test](https://example.com)**' },
                    { type: 'markdown', text: 'Click [here](https://example.com) for **details**' },
                    ...contextBlocks,
                    { type: 'image', image_url: 'https://example.com/image.png', alt_text: 'image' },
                ]
            }]
        }
        expect(getSlackPayload(inputs)).toStrictEqual(want)
    })

    test("color is zero-padded", () => {
        const inputs: Inputs = {
            ...baseInputs,
            color: 0x00ff,
            nocontext: true,
            notimestamp: true,
        }
        expect(getSlackPayload(inputs)).toMatchObject({ attachments: [{ color: '#0000ff' }] })
    })

    test("texts are truncated to Discord limits", () => {
        formatEvent.mockReturnValueOnce('e'.repeat(constants.MAX_EMBED_FIELD_VALUE_LENGTH + 1))
        const inputs: Inputs = {
            ...baseInputs,
            noprefix: true,
            notimestamp: true,
            title: 't'.repeat(constants.MAX_EMBED_TITLE_LENGTH + 1),
            description: 'd'.repeat(constants.MAX_EMBED_DESCRIPTION_LENGTH + 1),
            content: 'c'.repeat(constants.MAX_WEBHOOK_CONTENT_LENGTH + 1),
        }
        const got: any = getSlackPayload(inputs)
        const [title, description, , event] = got.attachments[0].blocks
        expect(title.text).toBe(`**${'t'.repeat(constants.MAX_EMBED_TITLE_LENGTH - 3)}...**`)
        expect(description.text).toHaveLength(constants.MAX_EMBED_DESCRIPTION_LENGTH)
        expect(event.text).toBe(`**Event - push**\n${'e'.repeat(constants.MAX_EMBED_FIELD_VALUE_LENGTH - 3)}...`)
        expect(got.text).toHaveLength(constants.MAX_WEBHOOK_CONTENT_LENGTH)
        expect(got.blocks[0].text).toHaveLength(constants.MAX_WEBHOOK_CONTENT_LENGTH)
    })

    test("description is trimmed when markdown total exceeds the cap", () => {
        const url = 'https://example.com/' + 'u'.repeat(9000)
        const inputs: Inputs = {
            ...baseInputs,
            nocontext: true,
            noprefix: true,
            notimestamp: true,
            title: 'title',
            url,
            description: 'd'.repeat(constants.MAX_EMBED_DESCRIPTION_LENGTH),
        }
        const got: any = getSlackPayload(inputs)
        const total = got.attachments[0].blocks.reduce((sum: number, b: any) => sum + b.text.length, 0)
        expect(total).toBe(constants.MAX_SLACK_MARKDOWN_TOTAL_LENGTH)
    })
})
