# BACHIANASH — Etapa 1.5

Visualizador local do Art Mechanism para o acoplamento específico `C_AB` (`A.P1 ↔ B.P1`). A aplicação Vite apresenta objetos independentes A e B, portas, handshake do protocolo 1.0, estados do acoplamento, EventLog e a cadeia causal `touch(A) → movement(B) → light(A)`. Não há backend, broker, banco de dados, cloud ou dependência de hardware.

## Instalação e execução

Requer Node.js e pnpm. Instale e abra o instrumento local:

```sh
pnpm install
pnpm dev
```

O Vite informa a URL do visualizador, normalmente `http://localhost:5173`. Esse servidor serve somente os arquivos da ferramenta de desenvolvimento; ele não integra a operação do acoplamento.

## Controles

- **ACOPLAR** inicia uma única execução real do handshake de 0 a 5000 ms.
- **TOCAR A** é disponibilizado somente em `ACTIVE` e chama `touchA()`; TOUCH, MOVEMENT e LIGHT exibidos são eventos reais do domínio.
- **DESACOPLAR** termina uma execução durante o handshake ou após `ACTIVE`, cancelando as transições agendadas restantes.
- **REINICIAR** descarta com segurança a simulação anterior e cria uma instância nova, desconectada e com EventLog vazio. O histórico anterior não é apagado nem alterado.

O fluxo da interface é `ArtMechanismSimulation → EventLog e estados reais → SimulationController → projeção visual`. O visualizador não mantém um roteiro paralelo e não implementa regras do protocolo. Marcadores da linha temporal apenas selecionam eventos para inspeção.

## Comandos

```sh
pnpm dev        # visualizador local Vite
pnpm sim        # simulador textual do mesmo núcleo
pnpm build      # typecheck e build web em dist-vite/
pnpm build:core # emissão TypeScript do núcleo em dist/core/
pnpm typecheck
pnpm lint
pnpm test
```

Os testes usam timers falsos e não esperam cinco segundos reais.

## Decisões posteriores de hardware

Somente quando houver protótipos serão escolhidos conectores elétricos e pinagem, detecção física/debounce, UART versus ESP-NOW versus TWAI/CAN, framing e checksums, retries/timeouts, negociação de energia, limites de memória persistente, segurança, sincronização de relógio e recuperação de brownout ou hot unplug. MQTT e infraestrutura continuam como adaptadores observacionais opcionais, nunca requisitos da operação local.
