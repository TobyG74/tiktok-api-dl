import type { TestContext } from "node:test"
import { getGlobalDispatcher, MockAgent, setGlobalDispatcher } from "undici"

export const interceptHttpRequests = (t: TestContext): MockAgent => {
  const previous = getGlobalDispatcher()
  const agent = new MockAgent()
  agent.disableNetConnect()
  setGlobalDispatcher(agent)

  t.after(async () => {
    try {
      agent.assertNoPendingInterceptors()
    } finally {
      setGlobalDispatcher(previous)
      await agent.close()
    }
  })

  return agent
}
