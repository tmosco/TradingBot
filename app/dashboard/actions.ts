// lib/actions/adminActions.ts

import { accountModel } from "../data/accountModel";



export async function fetchUserAccounts() {
  return [accountModel.mockRegularUserAccounts()];
}
