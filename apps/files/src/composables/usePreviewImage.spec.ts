/*!
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { File } from '@nextcloud/files'
import { describe, expect, it } from 'vitest'
import { usePreviewImage } from './usePreviewImage.ts'

/**
 * Get the cache buster of the preview URL for a node
 *
 * @param node - The node to get the preview for
 */
function getCacheBuster(node: File): string | null {
	const preview = usePreviewImage(node).value
	expect(preview).toBeTypeOf('string')
	return new URL(preview!).searchParams.get('v')
}

describe('Composables: usePreviewImage', () => {
	const baseNode = {
		source: 'http://nextcloud.local/remote.php/dav/files/admin/image.jpg',
		owner: 'admin',
		mime: 'image/jpeg',
		root: '/files/admin',
	}

	it('uses the full etag as cache buster', () => {
		const node = new File({
			...baseNode,
			id: 1,
			attributes: { 'has-preview': true, etag: '6763a3f0b2c4e' },
		})
		expect(getCacheBuster(node)).toBe('6763a3f0b2c4e')
	})

	it('changes the cache buster for etags sharing the first characters', () => {
		const before = new File({
			...baseNode,
			id: 1,
			attributes: { 'has-preview': true, etag: '6763a3f0b2c4e' },
		})
		const after = new File({
			...baseNode,
			id: 1,
			attributes: { 'has-preview': true, etag: '6763a3f1d9a07' },
		})
		expect(getCacheBuster(before)).not.toBe(getCacheBuster(after))
	})

	it('uses the mtime as cache buster without etag', () => {
		const node = new File({
			...baseNode,
			id: 1,
			mtime: new Date(1765900000123),
			attributes: { 'has-preview': true },
		})
		expect(getCacheBuster(node)).toBe('1765900000123')
	})
})
