/*!
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import type { IView } from '@nextcloud/files'
import type { IStorage } from '../types.ts'

import { Folder, Permission } from '@nextcloud/files'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { StorageStatus } from '../types.ts'
import { action } from './inlineStorageCheckAction.ts'

const getStatus = vi.hoisted(() => vi.fn())
vi.mock('../services/externalStorage.ts', () => ({ getStatus }))

const view = {
	id: 'extstoragemounts',
	name: 'External storage',
} as IView

function createStorage() {
	return new Folder({
		id: 1,
		source: 'https://cloud.domain.com/remote.php/dav/files/admin/Foo/',
		owner: 'admin',
		root: '/files/admin',
		permissions: Permission.ALL,
		attributes: {
			scope: 'system',
			backend: 'SFTP',
		},
	})
}

describe('Inline storage check action', () => {
	beforeEach(() => {
		getStatus.mockReset()
	})

	test('Renders nothing once the storage check succeeded', async () => {
		getStatus.mockResolvedValue({ data: { status: StorageStatus.Success } as IStorage })
		const storage = createStorage()

		const result = await action.renderInline!({
			view,
			nodes: [storage],
			folder: {} as Folder,
			contents: [],
		})

		expect(getStatus).toHaveBeenCalledWith(storage.id, true)
		expect(result).toBeNull()
		expect(storage.attributes.config.status).toBe(StorageStatus.Success)
	})

	test('Renders an error icon when the storage check failed', async () => {
		getStatus.mockResolvedValue({ data: { status: StorageStatus.Error, statusMessage: 'Connection refused' } as IStorage })

		const result = await action.renderInline!({
			view,
			nodes: [createStorage()],
			folder: {} as Folder,
			contents: [],
		})

		expect(result).toBeInstanceOf(HTMLElement)
		expect(result!.textContent).not.toContain('Checking storage')
		expect(result!.title).toBe('Connection refused')
		expect(result!.querySelector('.files-list__row-status--error')).not.toBeNull()
	})
})
