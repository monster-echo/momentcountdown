import { AppStore } from '../data/AppStore';
import { Layout } from '../common/Layout';

/**
 * 通用 UI 小件（设计规范 §5）。全部 V2：颜色只走令牌或 AppStore.palette，不写死品牌色。
 */

/** 底部轻提示，2 秒。 */
export function toast(ui: UIContext, message: string): void {
  try {
    ui.getPromptAction().showToast({ message: message, duration: 1800 });
  } catch (_e) {
    // 非 UI 上下文时静默
  }
}

/** 危险 / 普通确认框。确认按钮文字默认取强调色，danger 时取红色。 */
export function confirmDialog(ui: UIContext, title: string, message: string, okText: string, danger: boolean,
  onOk: () => void): void {
  ui.showAlertDialog({
    title: title,
    message: message,
    autoCancel: true,
    alignment: DialogAlignment.Center,
    primaryButton: {
      value: '取消',
      action: () => {}
    },
    secondaryButton: {
      value: okText,
      fontColor: danger ? $r('app.color.danger') : $r('app.color.accent_text'),
      action: () => {
        onOk();
      }
    }
  });
}

/** 金色 PRO 小角标。 */
@ComponentV2
export struct ProBadge {
  @Param label: string = 'PRO';

  build() {
    Text(this.label)
      .fontSize(12)
      .fontWeight(FontWeight.Bold)
      .fontColor($r('app.color.on_accent'))
      .padding({ left: 4, right: 4, top: 4, bottom: 4 })
      .borderRadius(4)
      .backgroundColor($r('app.color.pro_gold'))
      .letterSpacing(0.8)
  }
}

/** 分段控件（2–4 项）：轨道 bg_track，选中项白底浮起。 */
@ComponentV2
export struct Segmented {
  @Param options: string[] = [];
  @Param selected: number = 0;
  @Param accentText: string = '#A84215';
  @Event onSelect: (index: number) => void = () => {};

  build() {
    Row() {
      ForEach(this.options, (option: string, index: number) => {
        Button({ type: ButtonType.Normal, stateEffect: true }) {
          Text(option)
            .fontSize(14)
            .fontWeight(this.selected === index ? FontWeight.Medium : FontWeight.Regular)
            .fontColor(this.selected === index ? $r('app.color.ink_primary') : $r('app.color.ink_secondary'))
            .textAlign(TextAlign.Center)
        }
        .layoutWeight(1)
        .height(44)
        .borderRadius(12)
        .backgroundColor(this.selected === index ? $r('app.color.seg_thumb') : Color.Transparent)
        .accessibilityText(option)
        .onClick(() => {
          this.onSelect(index);
        })
      }, (option: string, index: number) => `${option}_${index}_${this.selected === index}`)
    }
    .width('100%')
    .padding(Layout.S4)
    .backgroundColor($r('app.color.bg_track'))
    .borderRadius(12)
  }
}

/** 胶囊 Chip：分类、提醒档位。选中为深底白字。 */
@ComponentV2
export struct Chip {
  @Param label: string = '';
  @Param emoji: string = '';
  @Param selected: boolean = false;
  @Param accentText: string = '#A84215';
  @Event onTap: () => void = () => {};

  build() {
    Button({ type: ButtonType.Normal, stateEffect: true }) {
      Text(this.label)
        .fontSize(14)
        .fontWeight(this.selected ? FontWeight.Medium : FontWeight.Regular)
        .fontColor(this.selected ? $r('app.color.bg_card') : $r('app.color.ink_primary'))
        .maxLines(1)
    }
    .height(44)
    .padding({ left: 16, right: 16 })
    .borderRadius(22)
    .clip(true)
    .backgroundColor(this.selected ? $r('app.color.ink_primary') : $r('app.color.bg_track'))
    .accessibilityText(this.label)
    .onClick(() => {
      this.onTap();
    })
  }
}

/** 主按钮：白字压 accent_strong，18fp 粗体（大字，对比度 ≥ 3:1）。 */
@ComponentV2
export struct PrimaryButton {
  @Param label: string = '';
  @Param busy: boolean = false;
  @Param isEnabled: boolean = true;
  @Param gold: boolean = false;
  @Local store: AppStore = AppStore.getInstance();
  @Event onTap: () => void = () => {};

  build() {
    Button({ type: ButtonType.Normal, stateEffect: true }) {
      Text(this.busy ? '请稍候…' : this.label)
        .fontSize(16)
        .fontWeight(FontWeight.Medium)
        .fontColor($r('app.color.on_accent'))
        .textAlign(TextAlign.Center)
    }
    .width('100%')
    .height(48)
    .borderRadius(Layout.R_CONTROL)
    .backgroundColor(this.gold ? $r('app.color.pro_gold') : this.store.palette.strong)
    .opacity(this.isEnabled && !this.busy ? 1 : 0.4)
    .enabled(this.isEnabled && !this.busy)
    .accessibilityText(this.label)
    .onClick(() => {
      if (this.isEnabled && !this.busy) {
        this.onTap();
      }
    })
  }
}

/** 次按钮：透明底 + 细边。 */
@ComponentV2
export struct GhostButton {
  @Param label: string = '';
  @Param danger: boolean = false;
  @Event onTap: () => void = () => {};

  build() {
    Button({ type: ButtonType.Normal, stateEffect: true }) {
      Text(this.label)
        .fontSize(15)
        .fontWeight(FontWeight.Medium)
        .fontColor(this.danger ? $r('app.color.danger') : $r('app.color.ink_primary'))
        .textAlign(TextAlign.Center)
    }
    .width('100%')
    .height(48)
    .borderRadius(Layout.R_CONTROL)
    .backgroundColor($r('app.color.bg_card'))
    .shadow({ radius: 6, color: '#0A000000', offsetX: 0, offsetY: 2 })
    .accessibilityText(this.label)
    .onClick(() => {
      this.onTap();
    })
  }
}

/** 圆形图标按钮：44×48 触控区，图标 ≥ 16vp（评审按实际占位验收）。 */
@ComponentV2
export struct IconCircleButton {
  @Param symbol: Resource = $r('sys.symbol.xmark');
  @Param iconSize: number = 20;
  @Param tint: ResourceColor = $r('app.color.ink_primary');
  @Param bg: ResourceColor = Color.Transparent;
  @Param a11y: string = '';
  @Event onTap: () => void = () => {};

  build() {
    Button({ type: ButtonType.Circle }) {
      SymbolGlyph(this.symbol)
        .fontSize(this.iconSize)
        .fontColor([this.tint])
    }
    .width(44)
    .height(44)
    .backgroundColor(this.bg)
    .accessibilityText(this.a11y)
    .onClick(() => {
      this.onTap();
    })
  }
}

/** 返回键：16×16vp 的 chevron 资源（不要用 SymbolGlyph chevron，占位只有 7.5vp 宽）。 */
@ComponentV2
export struct BackButton {
  @Param tint: ResourceColor = $r('app.color.ink_primary');
  @Param bg: ResourceColor = $r('app.color.bg_card');
  @Event onTap: () => void = () => {};

  build() {
    Button({ type: ButtonType.Circle }) {
      Image($r('app.media.ic_chevron_left'))
        .width(16)
        .height(16)
        .fillColor(this.tint)
        .draggable(false)
    }
    .width(44)
    .height(44)
    .backgroundColor(this.bg)
    .accessibilityText('返回')
    .onClick(() => {
      this.onTap();
    })
  }
}

/** 右箭头指示：16×16vp 资源，设置行 / 可点击行末尾用。 */
@ComponentV2
export struct ChevronHint {
  @Param tint: ResourceColor = $r('app.color.ink_secondary');

  build() {
    Image($r('app.media.ic_chevron_right'))
      .width(16)
      .height(16)
      .fillColor(this.tint)
      .draggable(false)
  }
}

/** 设置分组标题。 */
@ComponentV2
export struct GroupTitle {
  @Param text: string = '';

  build() {
    Text(this.text)
      .fontSize(12)
      .fontWeight(FontWeight.Medium)
      .fontColor($r('app.color.ink_secondary'))
      .padding({ left: 4, bottom: 4 })
      .width('100%')
  }
}

/** 设置 / 表单行：左侧标题，右侧值、开关或自定义插槽。 */
@ComponentV2
export struct SettingsRow {
  @Param title: string = '';
  @Param value: string = '';
  @Param hint: boolean = false;
  @Param showDivider: boolean = false;
  @Param minHeight: number = 56;
  @BuilderParam accessory: () => void = this.emptyAccessory;
  @Event onTap: () => void = () => {};

  @Builder
  emptyAccessory() {
  }

  build() {
    Row({ space: 12 }) {
      Text(this.title)
        .fontSize(15)
        .fontColor($r('app.color.ink_primary'))
        .maxLines(2)
        .layoutWeight(1)
      this.accessory()
      if (this.value !== '') {
        Text(this.value)
          .fontSize(14)
          .fontColor($r('app.color.ink_secondary'))
          .maxLines(1)
      }
      if (this.hint) {
        ChevronHint()
      }
    }
    .width('100%')
    .constraintSize({ minHeight: this.minHeight })
    .padding({ left: Layout.S16, right: Layout.S16, top: Layout.S12, bottom: Layout.S12 })
    .alignItems(VerticalAlign.Center)
    .onClick(() => {
      this.onTap();
    })
  }
}

/** 分组容器：白色圆角卡。 */
@ComponentV2
export struct GroupCard {
  @BuilderParam content: () => void = this.emptyContent;

  @Builder
  emptyContent() {
  }

  build() {
    Column() {
      this.content()
    }
    .width('100%')
    .backgroundColor($r('app.color.bg_card'))
    .borderRadius(Layout.R_CARD)
    .clip(true)
  }
}

/** 行间分割线，缩进到标题之后。 */
@ComponentV2
export struct RowDivider {
  @Param inset: number = 16;

  build() {
    Divider()
      .color($r('app.color.line'))
      .strokeWidth(1)
      .margin({ left: this.inset })
  }
}

/**
 * 权限说明浮层（设计规范 §5.6）：图标 +「我们需要 X，用于 Y，仅在本机使用」+ 两个按钮。
 * 以半屏面板呈现，由调用方放进 BottomSheet。
 */
@ComponentV2
export struct PermissionExplain {
  @Param symbol: Resource = $r('sys.symbol.bell');
  @Param title: string = '';
  @Param reason: string = '';
  @Param scope: string = '仅在本机使用，不会上传';
  @Param confirmText: string = '允许';
  @Event onConfirm: () => void = () => {};
  @Event onCancel: () => void = () => {};

  build() {
    Column({ space: 16 }) {
      Column() {
        SymbolGlyph(this.symbol)
          .fontSize(28)
          .fontColor([$r('app.color.accent_text')])
      }
      .width(64)
      .height(64)
      .borderRadius(32)
      .backgroundColor($r('app.color.accent_soft'))
      .justifyContent(FlexAlign.Center)

      Text(this.title)
        .fontSize(20)
        .fontWeight(FontWeight.Bold)
        .fontColor($r('app.color.ink_primary'))

      Text(this.reason)
        .fontSize(15)
        .lineHeight(24)
        .fontColor($r('app.color.ink_secondary'))
        .textAlign(TextAlign.Center)

      Row({ space: 8 }) {
        SymbolGlyph($r('sys.symbol.shield_checkered'))
          .fontSize(14)
          .fontColor([$r('app.color.ink_secondary')])
        Text(this.scope)
          .fontSize(13)
          .fontColor($r('app.color.ink_secondary'))
      }

      PrimaryButton({ label: this.confirmText, onTap: () => this.onConfirm() })
      GhostButton({ label: '暂不', onTap: () => this.onCancel() })
    }
    .width('100%')
    .layoutWeight(1)
    .justifyContent(FlexAlign.Center)
    .alignItems(HorizontalAlign.Center)
  }
}

/** 表单行：左侧 44vp 宽的标签 + 右侧自定义内容（输入、分段控件、取值文字）。 */
@ComponentV2
export struct FieldRow {
  @Param label: string = '';
  @Param minHeight: number = 56;
  @BuilderParam content: () => void = this.emptyField;
  @Event onTap: () => void = () => {};

  @Builder
  emptyField() {
  }

  build() {
    Row({ space: 12 }) {
      Text(this.label)
        .fontSize(15)
        .fontColor($r('app.color.ink_secondary'))
        .width(44)
        .flexShrink(0)
      // 右侧内容只能占「标签之外」的宽度：内部再包一层 Row 吃掉剩余空间，
      // 否则 100% 宽的控件（比如分段控件）会按整行宽算，从右边溢出
      Row({ space: 4 }) {
        this.content()
      }
      .layoutWeight(1)
      .justifyContent(FlexAlign.End)
    }
    .width('100%')
    .constraintSize({ minHeight: this.minHeight })
    .padding({ left: 16, right: 16, top: 8, bottom: 8 })
    .alignItems(VerticalAlign.Center)
    .onClick(() => {
      this.onTap();
    })
  }
}

/** 带开关的设置行。 */
@ComponentV2
export struct ToggleRow {
  @Param title: string = '';
  @Param accent: string = '#FF7A45';
  @Param isOn: boolean = false;
  @Event onChange: (value: boolean) => void = () => {};

  build() {
    Row({ space: 12 }) {
      Text(this.title)
        .fontSize(15)
        .fontColor($r('app.color.ink_primary'))
        .layoutWeight(1)
      Toggle({ type: ToggleType.Switch, isOn: this.isOn })
        .selectedColor(this.accent)
        .switchPointColor($r('app.color.bg_card'))
        .onChange((value: boolean) => {
          this.onChange(value);
        })
    }
    .width('100%')
    .constraintSize({ minHeight: 54 })
    .padding({ left: 16, right: 16, top: 8, bottom: 8 })
  }
}

/**
 * 页内底部面板：遮罩 + 圆角容器 + 下拉关闭。
 *
 * 不用系统 bindSheet：Navigation 分栏（平板横屏 / 2in1）时，挂在 NavDestination 上的 bindSheet
 * 会被画到左侧列表栏上。这个面板挂在页面根 Stack 里，位置完全由页面决定。
 * 用法：BottomSheet({ show, title, panelHeight, bottomInset, floating, maxWidth, onClose }) { 内容 }
 */
@ComponentV2
export struct BottomSheet {
  @Param show: boolean = false;
  @Param title: string = '';
  /** 面板高度（vp）。内容区自己决定怎么排；名字不能叫 height，会和 CustomComponent 自带属性冲突 */
  @Param panelHeight: number = 480;
  /** 底部要给系统手势条让出的高度 */
  @Param bottomInset: number = 0;
  /** 宽屏浮层：面板限宽居中、四角圆角、离底悬浮。平板分栏 / 2in1 上内容不多的面板用 */
  @Param floating: boolean = false;
  /** 浮层最大宽度（vp），仅 floating 时生效 */
  @Param maxWidth: number = 560;
  @BuilderParam content: () => void = this.emptySheet;
  @Event onClose: () => void = () => {};
  private counted: boolean = false;

  aboutToAppear(): void {
    this.syncTabBar();
  }

  aboutToDisappear(): void {
    if (this.counted) {
      AppStore.getInstance().tabSheetDepth--;
      this.counted = false;
    }
  }

  /** 面板画在标签栏下面，所以面板展开期间要让 Index 先把标签栏收起来。 */
  private syncTabBar(): void {
    const store: AppStore = AppStore.getInstance();
    if (this.show && !this.counted) {
      store.tabSheetDepth++;
      this.counted = true;
    } else if (!this.show && this.counted) {
      store.tabSheetDepth--;
      this.counted = false;
    }
  }

  @Monitor('show')
  onShowChange(): void {
    this.syncTabBar();
  }

  @Builder
  emptySheet() {
  }

  build() {
    Stack({ alignContent: Alignment.Bottom }) {
      if (this.show) {
        Column()
          .width('100%')
          .height('100%')
          .backgroundColor($r('app.color.scrim'))
          .transition(TransitionEffect.OPACITY.animation({ duration: 200 }))
          .onClick(() => {
            this.onClose();
          })

        Column({ space: 12 }) {
          Column()
            .width(36)
            .height(4)
            .borderRadius(2)
            .backgroundColor($r('app.color.ink_secondary'))
            .opacity(0.4)
          if (this.title !== '') {
            Text(this.title)
              .fontSize(20)
              .fontWeight(FontWeight.Bold)
              .fontColor($r('app.color.ink_primary'))
              .width('100%')
              .textAlign(TextAlign.Start)
          }
          this.content()
        }
        .width('100%')
        .constraintSize({ maxWidth: this.floating ? this.maxWidth : '100%' })
        .height(this.panelHeight + (this.floating ? 0 : this.bottomInset))
        .margin({ bottom: this.floating ? 16 : 0 })
        .padding({ left: 16, right: 16, top: 8, bottom: (this.floating ? 0 : this.bottomInset) + 12 })
        .borderRadius(this.floating ? 26 : { topLeft: 26, topRight: 26 })
        .backgroundColor($r('app.color.bg_primary'))
        .shadow(this.floating
          ? { radius: 48, color: '#73000000', offsetX: 0, offsetY: -8 }
          : { radius: 0, color: '#00000000', offsetX: 0, offsetY: 0 })
        .alignItems(HorizontalAlign.Start)
        .clip(true)
        .transition(TransitionEffect.translate({ y: 720 }).combine(TransitionEffect.OPACITY)
          .animation({ duration: 280, curve: Curve.EaseOut }))
        // 在面板空白处下拉也能关闭；内部可滚动区域优先消费自己的手势
        .gesture(
          PanGesture({ direction: PanDirection.Down, distance: 24 })
            .onActionEnd((event: GestureEvent) => {
              if (event.offsetY > 70) {
                this.onClose();
              }
            })
        )
      }
    }
    .width('100%')
    .height('100%')
    // 面板没显示时不能挡住底下的页面
    .hitTestBehavior(HitTestMode.None)
  }
}

/**
 * 页内确认弹层：替代系统 showAlertDialog，彻底避免长按上下文菜单收起动画吞掉弹窗，
 * 且危险操作确认按钮统一采用高对比度实心红底白字（danger_solid）。
 */
@ComponentV2
export struct ConfirmOverlay {
  @Param show: boolean = false;
  @Param title: string = '';
  @Param message: string = '';
  @Param confirmText: string = '确定';
  @Param cancelText: string = '取消';
  @Param danger: boolean = true;
  @Event onConfirm: () => void = () => {};
  @Event onCancel: () => void = () => {};
  private counted: boolean = false;

  aboutToAppear(): void {
    this.syncTabBar();
  }

  aboutToDisappear(): void {
    if (this.counted) {
      AppStore.getInstance().tabSheetDepth--;
      this.counted = false;
    }
  }

  private syncTabBar(): void {
    const store: AppStore = AppStore.getInstance();
    if (this.show && !this.counted) {
      store.tabSheetDepth++;
      this.counted = true;
    } else if (!this.show && this.counted) {
      store.tabSheetDepth--;
      this.counted = false;
    }
  }

  @Monitor('show')
  onShowChange(): void {
    this.syncTabBar();
  }

  build() {
    Stack({ alignContent: Alignment.Center }) {
      if (this.show) {
        Column()
          .width('100%')
          .height('100%')
          .backgroundColor($r('app.color.scrim'))
          .onClick(() => {
            this.onCancel();
          })

        Column({ space: Layout.S12 }) {
          Text(this.title)
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor($r('app.color.ink_primary'))
            .width('100%')
          if (this.message !== '') {
            Text(this.message)
              .fontSize(14)
              .lineHeight(21)
              .fontColor($r('app.color.ink_secondary'))
              .width('100%')
          }
          Row({ space: Layout.S12 }) {
            Button({ type: ButtonType.Normal, stateEffect: true }) {
              Text(this.cancelText)
                .fontSize(15)
                .fontWeight(FontWeight.Medium)
                .fontColor($r('app.color.ink_primary'))
            }
            .layoutWeight(1)
            .height(44)
            .borderRadius(Layout.R_CONTROL)
            .backgroundColor($r('app.color.bg_track'))
            .accessibilityText(this.cancelText)
            .onClick(() => {
              this.onCancel();
            })

            Button({ type: ButtonType.Normal, stateEffect: true }) {
              Text(this.confirmText)
                .fontSize(15)
                .fontWeight(FontWeight.Bold)
                .fontColor($r('app.color.on_accent'))
            }
            .layoutWeight(1)
            .height(44)
            .borderRadius(Layout.R_CONTROL)
            .backgroundColor(this.danger ? $r('app.color.danger_solid') : $r('app.color.accent_solid'))
            .accessibilityText(this.confirmText)
            .onClick(() => {
              this.onConfirm();
            })
          }
          .width('100%')
          .margin({ top: Layout.S4 })
        }
        .width('86%')
        .constraintSize({ maxWidth: 380 })
        .padding(Layout.S24)
        .borderRadius(Layout.R_CARD)
        .backgroundColor($r('app.color.bg_card'))
        .shadow({ radius: 28, color: '#33000000', offsetX: 0, offsetY: 8 })
        .alignItems(HorizontalAlign.Start)
        .onClick(() => {})
      }
    }
    .width('100%')
    .height('100%')
    .hitTestBehavior(HitTestMode.None)
  }
}
