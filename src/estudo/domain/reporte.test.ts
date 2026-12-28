import { expect, it } from 'vitest'
import { MOTIVOS_NA_PROVA, problemaDoReporte } from './reporte'

it('exige o motivo', () => {
  expect(problemaDoReporte({ comentario: 'texto' })).toBe('Escolha o motivo.')
  expect(problemaDoReporte({ motivo: 'gabarito', comentario: '' })).toBeNull()
})

it('na prova, não oferece reportar o gabarito', () => {
  expect(MOTIVOS_NA_PROVA).toEqual(['enunciado', 'escrita', 'desatualizada', 'outro'])
})

it('exige comentário só no motivo "outro"', () => {
  expect(problemaDoReporte({ motivo: 'outro', comentario: ' \n' })).toBe('Conte no comentário qual é o problema.')
  expect(problemaDoReporte({ motivo: 'outro', comentario: 'imagem' })).toBeNull()
})
