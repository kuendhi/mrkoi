import type User from '#models/user'
import { BasePolicy } from '@adonisjs/bouncer'
import type { AuthorizerResponse } from '@adonisjs/bouncer/types'

export default class AdminPolicy extends BasePolicy {
  manageSettings(user: User): AuthorizerResponse {
    return user.role === 'super_admin'
  }

  manageUsers(user: User): AuthorizerResponse {
    return user.role === 'super_admin'
  }
}
