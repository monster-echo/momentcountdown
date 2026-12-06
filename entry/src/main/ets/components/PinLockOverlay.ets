import { AppConstants } from '../common/Constants';
import { Layout } from '../common/Layout';
import { AppStore } from '../data/AppStore';
import { IconCircleButton } from './Ui';

export type PinOverlayMode = 'unlock' | 'setup' | 'verify';

const KEYPAD_ROWS: string[][] = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['', '0', 'del']
];

/**
 * 4 位数字隐私密码锁全屏层：
 * - unlock：冷启动全屏解锁遮罩（不透明底色，拦截物理返回）；
 * - setup：两步设置新 4 位密码（首次输入 -> 再次确认）；
 * - verify：关闭或修改密码前先验证当前密码。
 */
@ComponentV2
export struct PinLockOverlay {
  @Param mode: PinOverlayMode = 'unlock';
  @Param verifyHint: string = '请输入当前 4 位密码以继续';
  @Event onUnlocked: () => void = () => {};
  @Event onSetupDone: (newPin: string) => void = () => {};
  @Event onVerified: () => void = () => {};
  @Event onCancel: () => void = () => {};

  @Local store: AppStore = AppStore.getInstance();
  @Local digits: string = '';
  @Local firstPin: string = '';
  @Local step: number = 0;
  @Local errorText: string = '';
  @Local checking: boolean = false;

  @Monitor('mode')
  onModeChanged(): void {
    this.digits = '';
    this.firstPin = '';
    this.step = 0;
    this.errorText = '';
    this.checking = false;
  }

  private titleText(): string {
    if (this.mode === 'setup') {
      return this.step === 0 ? '设置 4 位密码' : '再次输入确认密码';
    }
    if (this.mode === 'verify') {
      return '验证当前密码';
    }
    return `解锁${AppConstants.APP_NAME}`;
  }

  private subtitleText(): string {
    if (this.errorText !== '') {
      return this.errorText;
    }
    if (this.mode === 'setup') {
      return this.step === 0 ? '密码仅加密保存在本机，断网也可随时验证或关闭' : '请再输入一次刚才的 4 位数字';
    }
    if (this.mode === 'verify') {
      return this.verifyHint;
    }
    return '请输入 4 位数字隐私密码';
  }

  private tapDigit(d: string): void {
    if (this.checking || this.digits.length >= 4) {
      return;
    }
    if (this.errorText !== '') {
      this.errorText = '';
    }
    const next: string = this.digits + d;
    this.digits = next;
    if (next.length === 4) {
      this.checking = true;
      setTimeout(() => {
        this.evaluateCompletePin(next);
      }, 90);
    }
  }

  private tapBackspace(): void {
    if (this.checking || this.digits.length === 0) {
      return;
    }
    this.digits = this.digits.substring(0, this.digits.length - 1);
  }

  private evaluateCompletePin(pin: string): void {
    this.checking = false;
    if (this.mode === 'setup') {
      if (this.step === 0) {
        this.firstPin = pin;
        this.digits = '';
        this.step = 1;
        this.errorText = '';
        return;
      }
      if (pin === this.firstPin) {
        this.digits = '';
        this.firstPin = '';
        this.step = 0;
        this.onSetupDone(pin);
      } else {
        this.digits = '';
        this.firstPin = '';
        this.step = 0;
        this.errorText = '两次输入的密码不一致，请重新设置';
      }
      return;
    }

    if (this.mode === 'verify') {
      if (this.store.verifyPinInput(pin)) {
        this.digits = '';
        this.errorText = '';
        this.onVerified();
      } else {
        this.digits = '';
        this.errorText = '密码不正确，请重试';
      }
      return;
    }

    // unlock
    if (this.store.unlockWithPin(pin)) {
      this.digits = '';
      this.errorText = '';
      this.onUnlocked();
    } else {
      this.digits = '';
      this.errorText = '密码不正确，请重试';
    }
  }

  @Builder
  keyButton(key: string) {
    if (key === '') {
      Column()
        .width(68)
        .height(68)
    } else if (key === 'del') {
      Button({ type: ButtonType.Circle, stateEffect: true }) {
        Text('删除')
          .fontSize(14)
          .fontWeight(FontWeight.Medium)
          .fontColor($r('app.color.ink_primary'))
      }
      .width(68)
      .height(68)
      .backgroundColor($r('app.color.bg_track'))
      .accessibilityText('退格删除')
      .onClick(() => {
        this.tapBackspace();
      })
    } else {
      Button({ type: ButtonType.Circle, stateEffect: true }) {
        Text(key)
          .fontSize(24)
          .fontWeight(FontWeight.Bold)
          .fontColor($r('app.color.ink_primary'))
          .fontFeature('"tnum" on')
      }
      .width(68)
      .height(68)
      .backgroundColor($r('app.color.bg_card'))
      .accessibilityText(`数字 ${key}`)
      .onClick(() => {
        this.tapDigit(key);
      })
    }
  }

  build() {
    Column() {
      Row() {
        if (this.mode !== 'unlock') {
          IconCircleButton({
            symbol: $r('sys.symbol.xmark'),
            iconSize: 18,
            bg: $r('app.color.bg_card'),
            a11y: '取消',
            onTap: () => {
              this.onCancel();
            }
          })
        } else {
          Column().width(44).height(44)
        }
        Blank()
      }
      .width('100%')
      .padding({
        left: Layout.S16,
        right: Layout.S16,
        top: this.store.safeTopVp + Layout.S8
      })

      Column({ space: Layout.S16 }) {
        Column() {
          SymbolGlyph($r('sys.symbol.shield_checkered'))
            .fontSize(28)
            .fontColor([$r('app.color.accent_text')])
        }
        .width(64)
        .height(64)
        .borderRadius(32)
        .backgroundColor($r('app.color.accent_soft'))
        .justifyContent(FlexAlign.Center)

        Text(this.titleText())
          .fontSize(22)
          .fontWeight(FontWeight.Bold)
          .fontColor($r('app.color.ink_primary'))

        Text(this.subtitleText())
          .fontSize(13)
          .fontColor(this.errorText !== '' ? $r('app.color.danger') : $r('app.color.ink_secondary'))
          .textAlign(TextAlign.Center)
          .padding({ left: Layout.S24, right: Layout.S24 })

        Row({ space: Layout.S16 }) {
          ForEach([0, 1, 2, 3], (idx: number) => {
            Column()
              .width(14)
              .height(14)
              .borderRadius(7)
              .backgroundColor(idx < this.digits.length ? $r('app.color.ink_primary') : Color.Transparent)
              .border({
                width: 1.5,
                color: idx < this.digits.length ? $r('app.color.ink_primary') : $r('app.color.field_border')
              })
          }, (idx: number) => `${idx}_${idx < this.digits.length}`)
        }
        .padding({ top: Layout.S8, bottom: Layout.S16 })

        Column({ space: Layout.S16 }) {
          ForEach(KEYPAD_ROWS, (row: string[], rIdx: number) => {
            Row({ space: Layout.S24 }) {
              ForEach(row, (k: string, cIdx: number) => {
                this.keyButton(k)
              }, (k: string, cIdx: number) => `${rIdx}_${cIdx}_${k}`)
            }
            .justifyContent(FlexAlign.Center)
          }, (_row: string[], rIdx: number) => `row_${rIdx}`)
        }
      }
      .width('100%')
      .layoutWeight(1)
      .justifyContent(FlexAlign.Center)
      .alignItems(HorizontalAlign.Center)
      .padding({ bottom: this.store.safeBottomVp + Layout.S24 })
    }
    .width('100%')
    .height('100%')
    .backgroundColor($r('app.color.bg_primary'))
    .expandSafeArea([SafeAreaType.SYSTEM], [SafeAreaEdge.TOP, SafeAreaEdge.BOTTOM])
    .onClick(() => {})
  }
}
