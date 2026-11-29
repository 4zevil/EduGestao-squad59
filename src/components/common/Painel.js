import { useVisual } from './Preferencias';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export const CORES = {
  primaria: '#2457C5',
  primariaClara: '#E8EEFA',
  fundo: '#F4F7FC',
  cartao: '#FFFFFF',
  borda: '#E3E9F2',
  texto: '#172B4D',
  textoSecundario: '#5B6B84',
  sucesso: '#15803D',
  sucessoClaro: '#DCFCE7',
  alerta: '#946200',
  alertaClaro: '#FFF3CE',
  erro: '#B42318',
  erroClaro: '#FDE9E7',
};

export function dataPorExtenso(data = new Date()) {
  const texto = data.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

// Saudação no topo das telas iniciais.
export function Saudacao({ nome, perfil, direita }) {
  const { visual } = useVisual();
  return (
    <View style={visual(estilos.saudacao)}>
      <View style={visual(estilos.saudacaoTextos)}>
        <Text style={visual(estilos.perfil)}>{perfil}</Text>
        <Text style={visual(estilos.nome)} numberOfLines={1}>Olá, {nome}</Text>
        <Text style={visual(estilos.data)}>{dataPorExtenso()}</Text>
      </View>
      {direita}
    </View>
  );
}

// Cartão azul de destaque (pendências, próxima aula etc.).
export function CartaoDestaque({ titulo, descricao, valor, acao, onPress, children }) {
  const { visual, cor: corVisual } = useVisual();
  const Conteudo = (
    <>
      <View style={visual(estilos.destaqueLinha)}>
        <View style={visual(estilos.destaqueTextos)}>
          <Text style={visual(estilos.destaqueTitulo)}>{titulo}</Text>
          {descricao ? <Text style={visual(estilos.destaqueDescricao)}>{descricao}</Text> : null}
        </View>
        {valor !== undefined ? <Text style={visual(estilos.destaqueValor)}>{valor}</Text> : null}
      </View>
      {children}
      {acao ? (
        <View style={visual(estilos.destaqueAcao)}>
          <Text style={visual(estilos.destaqueAcaoTexto)}>{acao}</Text>
          <Ionicons name="chevron-forward" size={16} color={corVisual("#FFFFFF")} />
        </View>
      ) : null}
    </>
  );

  if (!onPress) return <View style={visual(estilos.destaque)}>{Conteudo}</View>;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={visual(({ pressed }) => [estilos.destaque, pressed && estilos.pressionado])}
    >
      {Conteudo}
    </Pressable>
  );
}

export function TituloSecao({ children }) {
  const { visual } = useVisual();
  return <Text style={visual(estilos.tituloSecao)}>{children}</Text>;
}

// Grade de atalhos com ícone, título e contador opcional.
export function GradeAtalhos({ itens, colunas = 2 }) {
  const { visual, cor: corVisual } = useVisual();
  return (
    <View style={visual(estilos.grade)}>
      {itens.map((item) => (
        <Pressable
          key={item.titulo}
          accessibilityRole="button"
          accessibilityLabel={item.titulo}
          onPress={item.onPress}
          style={visual(({ pressed }) => [
            estilos.atalho,
            { width: colunas === 3 ? '31.5%' : '48.5%' },
            pressed && estilos.pressionado,
          ])}
        >
          <View style={visual(estilos.atalhoTopo)}>
            <View style={visual(estilos.atalhoIcone)}>
              <Ionicons name={item.icone} size={22} color={corVisual(CORES.primaria)} />
            </View>
            {item.contador ? (
              <View style={visual(estilos.contador)}>
                <Text style={visual(estilos.contadorTexto)}>{item.contador}</Text>
              </View>
            ) : null}
          </View>
          <Text style={visual(estilos.atalhoTitulo)} numberOfLines={2}>{item.titulo}</Text>
          {item.descricao && colunas !== 3 ? (
            <Text style={visual(estilos.atalhoDescricao)} numberOfLines={2}>{item.descricao}</Text>
          ) : null}
        </Pressable>
      ))}
    </View>
  );
}

// Linha de lista compacta (ícone, título, detalhe e etiqueta de status).
export function ItemLista({ icone, titulo, detalhe, etiqueta, corEtiqueta, onPress }) {
  const { visual, cor: corVisual } = useVisual();
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      onPress={onPress}
      disabled={!onPress}
      style={visual(({ pressed }) => [estilos.item, pressed && estilos.pressionado])}
    >
      {icone ? (
        <View style={visual(estilos.itemIcone)}>
          <Ionicons name={icone} size={20} color={corVisual(CORES.primaria)} />
        </View>
      ) : null}
      <View style={visual(estilos.itemTextos)}>
        <Text style={visual(estilos.itemTitulo)} numberOfLines={2}>{titulo}</Text>
        {detalhe ? <Text style={visual(estilos.itemDetalhe)} numberOfLines={2}>{detalhe}</Text> : null}
      </View>
      {etiqueta ? <Etiqueta texto={etiqueta} cor={corEtiqueta} /> : null}
      {onPress ? <Ionicons name="chevron-forward" size={18} color={corVisual("#A0ACBA")} /> : null}
    </Pressable>
  );
}

const CORES_ETIQUETA = {
  sucesso: [CORES.sucesso, CORES.sucessoClaro],
  alerta: [CORES.alerta, CORES.alertaClaro],
  erro: [CORES.erro, CORES.erroClaro],
  info: [CORES.primaria, CORES.primariaClara],
};

// Etiqueta de status padrão (Pendente, Aprovada, Negada...).
export function Etiqueta({ texto, cor = 'info' }) {
  const { visual } = useVisual();
  const [frente, fundo] = CORES_ETIQUETA[cor] || CORES_ETIQUETA.info;
  return (
    <View style={visual([estilos.etiqueta, { backgroundColor: fundo }])}>
      <Text style={visual([estilos.etiquetaTexto, { color: frente }])}>{texto}</Text>
    </View>
  );
}

export function corDoStatus(status) {
  const s = String(status ?? '').toLowerCase();
  if (s.startsWith('aprovad') || s.startsWith('conclu') || s.includes('emitida')) return 'sucesso';
  if (s.startsWith('negad')) return 'erro';
  if (s.startsWith('pendente') || s.includes('aguardando') || s.includes('analise') || s.includes('análise')) return 'alerta';
  return 'info';
}

const estilos = StyleSheet.create({
  saudacao: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  saudacaoTextos: {
    flex: 1,
  },
  perfil: {
    color: CORES.primaria,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  nome: {
    color: CORES.texto,
    fontSize: 22,
    fontWeight: '700',
  },
  data: {
    color: CORES.textoSecundario,
    fontSize: 14,
    marginTop: 2,
  },
  destaque: {
    backgroundColor: CORES.primaria,
    borderRadius: 14,
    padding: 16,
    marginBottom: 20,
  },
  destaqueLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  destaqueTextos: {
    flex: 1,
  },
  destaqueTitulo: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  destaqueDescricao: {
    color: '#DCE6FB',
    fontSize: 14,
    marginTop: 3,
  },
  destaqueValor: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '800',
  },
  destaqueAcao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 12,
  },
  destaqueAcaoTexto: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  pressionado: {
    opacity: 0.85,
  },
  tituloSecao: {
    color: CORES.texto,
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 10,
  },
  grade: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
    marginBottom: 20,
  },
  atalho: {
    backgroundColor: CORES.cartao,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: CORES.borda,
    padding: 12,
    minHeight: 92,
  },
  atalhoTopo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  atalhoIcone: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: CORES.primariaClara,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contador: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 6,
    backgroundColor: CORES.erro,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contadorTexto: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  atalhoTitulo: {
    color: CORES.texto,
    fontSize: 14.5,
    fontWeight: '700',
  },
  atalhoDescricao: {
    color: CORES.textoSecundario,
    fontSize: 12.5,
    marginTop: 2,
    lineHeight: 17,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: CORES.cartao,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: CORES.borda,
    padding: 12,
    marginBottom: 8,
  },
  itemIcone: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: CORES.primariaClara,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemTextos: {
    flex: 1,
  },
  itemTitulo: {
    color: CORES.texto,
    fontSize: 15,
    fontWeight: '600',
  },
  itemDetalhe: {
    color: CORES.textoSecundario,
    fontSize: 13,
    marginTop: 2,
  },
  etiqueta: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  etiquetaTexto: {
    fontSize: 12,
    fontWeight: '700',
  },
});
