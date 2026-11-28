import { BreakpointType, CountdownEvent } from '../common/Types';
import { LengthMetrics } from '@kit.ArkUI';
import { Layout } from '../common/Layout';
import { AppStore } from '../data/AppStore';
import { emptyEvent } from '../data/EventDatabase';
import { AppConstants } from '../common/Constants';
import { CardBinding } from '../common/Types';
import { CoverSurface } from '../components/CoverSurface';
import {
  baseCovers, CARD_SKINS, CardSkin, coverById, CoverSpec, illustrationCovers, seriesCovers
} from '../model/Covers';
import { BottomSheet, ProBadge, PrimaryButton, Segmented, toast } from '../components/Ui';
import { CardPayload, CardService } from '../services/CardService';
import { CardFace1x2, CardFace2x2, CardFace4x2 } from '../widget/CardFaces';

interface CoverGroup {
  title: string;
  covers: CoverSpec[];
}

interface SkinGroup {
  title: string;
  skins: CardSkin[];
}

/**
 * 皮肤馆（P6）：「封面」与「桌面卡片皮肤」两个分页；点任意一款弹出预览，
 * 可设为默认。Pro 款允许预览，点「使用」时才拦截。
 */
@ComponentV2
export struct SkinsView {
  @Local store: AppStore = AppStore.getInstance();
  @Local tab: number = 0;
  @Local showDetail: boolean = false;
  @Local selectedCoverId: string = '';
  @Local selectedSkinId: string = '';

  private coverGroups(): CoverGroup[] {
    const freeIllus: CoverSpec[] = illustrationCovers().filter((cover: CoverSpec) => !cover.pro);
    const proIllus: CoverSpec[] = illustrationCovers().filter((cover: CoverSpec) => cover.pro);
    const night: CoverSpec[] = seriesCovers().filter((cover: CoverSpec) => cover.id.indexOf('night') >= 0);
    const mag: CoverSpec[] = seriesCovers().filter((cover: CoverSpec) => cover.id.indexOf('mag') >= 0);
    const groups: CoverGroup[] = [
      { title: '基础系列', covers: baseCovers() },
      { title: `插画暖卡 · 免费 ${freeIllus.length} 款`, covers: freeIllus },
      { title: '插画暖卡 · Pro', covers: proIllus },
      { title: '星夜系列 · Pro', covers: night },
      { title: '杂志刊系列 · Pro', covers: mag }
    ];
    return groups;
  }

  private skinGroups(): SkinGroup[] {
    const free: CardSkin[] = CARD_SKINS.filter((skin: CardSkin) => !skin.pro);
    const pro: CardSkin[] = CARD_SKINS.filter((skin: CardSkin) => skin.pro);
    const groups: SkinGroup[] = [
      { title: '基础卡片皮肤 · 免费', skins: free },
      { title: '2×4 高级背景卡 · Pro', skins: pro }
    ];
    return groups;
  }

  /** 预览用的日子：用户还没有日子时用一条示例。 */
  private sampleEvents(): CountdownEvent[] {
    if (this.store.events.length > 0) {
      return this.store.events;
    }
    const sample: CountdownEvent = emptyEvent();
    sample.title = '考研';
    sample.targetDate = '2026-12-20';
    sample.categoryId = 'exam';
    sample.coverId = 'b_exam_night';
    const list: CountdownEvent[] = [sample];
    return list;
  }

  private payloadFor(skinId: string, dimension: number): CardPayload {
    const events: CountdownEvent[] = this.sampleEvents();
    const binding: CardBinding = {
      formId: '',
      formName: dimension === 1 ? AppConstants.FORM_NAME_1X2
        : (dimension === 3 ? AppConstants.FORM_NAME_2X4 : AppConstants.FORM_NAME_2X2),
      dimension: dimension,
      primaryEventId: events[0].id,
      secondaryEventId: events.length > 1 ? events[1].id : '',
      skinId: skinId,
      updatedAt: Date.now()
    };
    return CardService.buildPayload(binding, binding.formName, dimension, events, this.store.settings, this.store.today);
  }

  private statusText(cover: CoverSpec): string {
    if (cover.pro && !this.store.isPro) {
      return 'Pro';
    }
    if (this.store.settings.defaultCoverId === cover.id) {
      return '使用中';
    }
    return '';
  }

  private skinStatus(skin: CardSkin): string {
    const s = this.store.settings;
    if (s.cardSkin2x2 === skin.id || s.cardSkin2x4 === skin.id) {
      return '使用中';
    }
    return skin.pro && !this.store.isPro ? 'Pro' : '';
  }

  private setDefaultCover(cover: CoverSpec): void {
    if (cover.pro && !this.store.isPro) {
      this.showDetail = false;
      setTimeout(() => {
        this.store.skinsStack.pushPath({ name: 'pro' });
      }, 120);
      return;
    }
    const next = this.store.cloneSettings();
    next.defaultCoverId = cover.id;
    this.store.persistSettings(next).then(() => {
      this.showDetail = false;
      toast(this.getUIContext(), `新日子将默认使用「${cover.name}」`);
    }).catch(() => {});
  }

  private setDefaultSkin(skin: CardSkin): void {
    if (skin.pro && !this.store.isPro) {
      this.showDetail = false;
      setTimeout(() => {
        this.store.skinsStack.pushPath({ name: 'pro' });
      }, 120);
      return;
    }
    const next = this.store.cloneSettings();
    // 「跟随封面」对所有尺寸都适用；固定皮肤只设给 2×2 与 2×4，1×2 保持极简
    next.cardSkin2x2 = skin.id;
    next.cardSkin2x4 = skin.id;
    this.store.persistSettings(next).then(() => {
      this.showDetail = false;
      toast(this.getUIContext(), `已设为默认：${skin.name}`);
    }).catch(() => {});
  }

  // ------------------------------------------------------------------ 瓦片与预览

  @Builder
  sampleLine(ink: ResourceColor, compact: boolean) {
    Column({ space: 4 }) {
      Text('距 考研')
        .fontSize(compact ? 12 : 13)
        .fontWeight(FontWeight.Bold)
        .fontColor(ink)
      Row({ space: 4 }) {
        Text('22')
          .fontSize(compact ? 30 : 36)
          .fontWeight(900)
          .fontColor(ink)
        Text('天')
          .fontSize(compact ? 12 : 14)
          .fontWeight(FontWeight.Bold)
          .fontColor(ink)
          .margin({ bottom: compact ? 5 : 6 })
      }
      .alignItems(VerticalAlign.Bottom)
    }
    .alignItems(HorizontalAlign.Start)
  }

  @Builder
  coverTile(cover: CoverSpec) {
    Column({ space: 8 }) {
      Stack({ alignContent: Alignment.TopStart }) {
        CoverSurface({ coverId: cover.id, legible: true })
        Column() {
          this.sampleLine($r(cover.fg === 'dark' ? 'app.color.cover_ink_dark' : 'app.color.cover_ink_light'), true)
        }
        .width('100%')
        .height('100%')
        .padding(12)
        .justifyContent(FlexAlign.Center)
        .hitTestBehavior(HitTestMode.Transparent)
      }
      .width('100%')
      .height(110)
      .borderRadius(12)
      .clip(true)

      Row({ space: 4 }) {
        Text(cover.name)
          .fontSize(14)
          .fontColor($r('app.color.ink_primary'))
          .maxLines(1)
          .layoutWeight(1)
        if (cover.pro && !this.store.isPro) {
          ProBadge()
        } else {
          Text(this.statusText(cover))
            .fontSize(12)
            .fontWeight(this.store.settings.defaultCoverId === cover.id ? FontWeight.Bold : FontWeight.Normal)
            .fontColor(this.store.settings.defaultCoverId === cover.id
              ? this.store.palette.text : $r('app.color.ink_secondary'))
        }
      }
      .width('100%')
    }
    .width('100%')
    .padding(12)
    .borderRadius(20)
    .backgroundColor($r('app.color.bg_card'))
    .accessibilityText(cover.name)
    .onClick(() => {
      this.selectedCoverId = cover.id;
      this.showDetail = true;
    })
  }

  @Builder
  skinTile(skin: CardSkin) {
    Column({ space: 8 }) {
      Stack({ alignContent: Alignment.TopStart }) {
        if (skin.kind === 'cover') {
          CoverSurface({ coverId: skin.coverId !== '' ? skin.coverId : this.payloadFor(skin.id, 2).coverId, legible: true })
        } else {
          Column()
            .width('100%')
            .height('100%')
            .linearGradient({ angle: 135, colors: [[skin.colors[0], 0], [skin.colors[1], 1]] })
        }
        Column() {
          this.sampleLine(skin.fg === 'dark' ? '#3A2A1E' : '#FFFFFF', true)
        }
        .width('100%')
        .height('100%')
        .padding(12)
        .justifyContent(FlexAlign.Center)
        .hitTestBehavior(HitTestMode.Transparent)
      }
      .width('100%')
      .height(110)
      .borderRadius(12)
      .clip(true)

      Row({ space: 4 }) {
        Text(skin.name)
          .fontSize(14)
          .fontColor($r('app.color.ink_primary'))
          .maxLines(1)
          .layoutWeight(1)
        if (skin.pro && !this.store.isPro) {
          ProBadge()
        } else {
          Text(this.skinStatus(skin))
            .fontSize(12)
            .fontWeight(this.skinStatus(skin) === '使用中' ? FontWeight.Bold : FontWeight.Normal)
            .fontColor(this.skinStatus(skin) === '使用中' ? this.store.palette.text : $r('app.color.ink_secondary'))
        }
      }
      .width('100%')
    }
    .width('100%')
    .padding(12)
    .borderRadius(20)
    .backgroundColor($r('app.color.bg_card'))
    .accessibilityText(skin.name)
    .onClick(() => {
      this.selectedSkinId = skin.id;
      this.showDetail = true;
    })
  }

  @Builder
  skinPreviews(skin: CardSkin) {
    Row({ space: 12 }) {
      Column() {
        CardFace2x2({
          hasData: this.payloadFor(skin.id, 2).hasData, title: this.payloadFor(skin.id, 2).title,
          caption: this.payloadFor(skin.id, 2).caption, numberText: this.payloadFor(skin.id, 2).numberText,
          unitText: this.payloadFor(skin.id, 2).unitText, dateText: this.payloadFor(skin.id, 2).dateText,
          subText: this.payloadFor(skin.id, 2).subText, coverId: this.payloadFor(skin.id, 2).coverId,
          muted: this.payloadFor(skin.id, 2).muted, eventId: '', skinKind: this.payloadFor(skin.id, 2).skinKind,
          skinCoverId: this.payloadFor(skin.id, 2).skinCoverId, skinColorA: this.payloadFor(skin.id, 2).skinColorA,
          skinColorB: this.payloadFor(skin.id, 2).skinColorB, skinInk: this.payloadFor(skin.id, 2).skinInk,
          interactive: false
        })
      }
      .width(116)
      .height(116)

      Column({ space: 8 }) {
        CardFace1x2({
          hasData: this.payloadFor(skin.id, 1).hasData, title: this.payloadFor(skin.id, 1).title,
          numberText: this.payloadFor(skin.id, 1).numberText, unitText: this.payloadFor(skin.id, 1).unitText,
          emoji: this.payloadFor(skin.id, 1).emoji, accentHex: this.payloadFor(skin.id, 1).accentHex,
          eventId: '', interactive: false
        })
          .width('100%')
          .height(48)
        CardFace4x2({
          hasData: this.payloadFor(skin.id, 3).hasData, title: this.payloadFor(skin.id, 3).title,
          caption: this.payloadFor(skin.id, 3).caption, numberText: this.payloadFor(skin.id, 3).numberText,
          unitText: this.payloadFor(skin.id, 3).unitText, dateText: this.payloadFor(skin.id, 3).dateText,
          subText: this.payloadFor(skin.id, 3).subText, coverId: this.payloadFor(skin.id, 3).coverId,
          muted: this.payloadFor(skin.id, 3).muted, eventId: '', hasSecond: this.payloadFor(skin.id, 3).hasSecond,
          title2: this.payloadFor(skin.id, 3).title2, number2: this.payloadFor(skin.id, 3).number2,
          date2: this.payloadFor(skin.id, 3).date2, sub2: this.payloadFor(skin.id, 3).sub2, eventId2: '',
          muted2: this.payloadFor(skin.id, 3).muted2, skinKind: this.payloadFor(skin.id, 3).skinKind,
          skinCoverId: this.payloadFor(skin.id, 3).skinCoverId, skinColorA: this.payloadFor(skin.id, 3).skinColorA,
          skinColorB: this.payloadFor(skin.id, 3).skinColorB, skinInk: this.payloadFor(skin.id, 3).skinInk,
          interactive: false
        })
          .width('100%')
          .height(60)
      }
      .layoutWeight(1)
    }
    .width('100%')
    .alignItems(VerticalAlign.Top)
  }

  private wide(): boolean {
    return Layout.useSidebar(this.store.currentBreakpoint);
  }

  /**
   * 网格单元宽度。列间距 12vp，要用 calc 从 100% 里扣掉：
   * 纯百分比（48.5% × 2）再加上间距会超过 100%，窄屏上每行就只剩一个。
   */
  private tileWidth(): string {
    const bp: BreakpointType = this.store.currentBreakpoint;
    return bp === 'sm' ? 'calc((100% - 12vp) / 2)'
      : (bp === 'md' ? 'calc((100% - 24vp) / 3)' : 'calc((100% - 36vp) / 4)');
  }

  @Builder
  coverPreview() {
    Stack({ alignContent: Alignment.TopStart }) {
      CoverSurface({ coverId: this.selectedCoverId, legible: true })
      Column() {
        this.sampleLine(
          $r(coverById(this.selectedCoverId).fg === 'dark' ? 'app.color.cover_ink_dark' : 'app.color.cover_ink_light'),
          false)
      }
      .width('100%')
      .height('100%')
      .padding(16)
      .justifyContent(FlexAlign.Center)
    }
    .width(this.wide() ? 300 : 220)
    .height(this.wide() ? 192 : 140)
    .borderRadius(20)
    .clip(true)
  }

  @Builder
  coverActions() {
    PrimaryButton({
      label: coverById(this.selectedCoverId).pro && !this.store.isPro ? '解锁 Pro 使用此封面'
        : (this.store.settings.defaultCoverId === this.selectedCoverId ? '已是新日子的默认封面' : '设为新日子的默认封面'),
      gold: coverById(this.selectedCoverId).pro && !this.store.isPro,
      isEnabled: this.store.settings.defaultCoverId !== this.selectedCoverId,
      onTap: () => {
        this.setDefaultCover(coverById(this.selectedCoverId));
      }
    })
  }

  @Builder
  detailSheet() {
    if (this.tab === 0) {
      if (this.wide()) {
        // 宽屏：左预览、右说明和按钮
        Row({ space: 24 }) {
          this.coverPreview()
          Column({ space: 16 }) {
            this.coverActions()
          }
          .layoutWeight(1)
          .justifyContent(FlexAlign.Center)
        }
        .width('100%')
        .layoutWeight(1)
        .padding({ left: 16, right: 16 })
      } else {
        Column({ space: 16 }) {
          this.coverPreview()
          this.coverActions()
        }
        .width('100%')
        .layoutWeight(1)
        .alignItems(HorizontalAlign.Center)
      }
    } else {
      Column({ space: 12 }) {
        Text(`${CARD_SKINS.filter((skin: CardSkin) => skin.id === this.selectedSkinId)[0].name} · 在三种尺寸卡片上的效果`)
          .fontSize(14)
          .fontColor($r('app.color.ink_secondary'))
          .width('100%')
          .textAlign(TextAlign.Center)
        this.skinPreviews(CARD_SKINS.filter((skin: CardSkin) => skin.id === this.selectedSkinId)[0])
        PrimaryButton({
          label: CARD_SKINS.filter((skin: CardSkin) => skin.id === this.selectedSkinId)[0].pro && !this.store.isPro
            ? '解锁 Pro 使用此皮肤' : '设为默认',
          gold: CARD_SKINS.filter((skin: CardSkin) => skin.id === this.selectedSkinId)[0].pro && !this.store.isPro,
          onTap: () => {
            this.setDefaultSkin(CARD_SKINS.filter((skin: CardSkin) => skin.id === this.selectedSkinId)[0]);
          }
        })
      }
      .width('100%')
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Center)
    }
  }

  build() {
    Stack({ alignContent: Alignment.TopStart }) {
      Column() {
        // 标题、分段控件、网格放进同一个限宽列，左边缘才对齐；宽屏（平板分栏 / 2in1）整列居中
        Column() {
          Text('皮肤馆')
            .fontSize(28)
            .fontWeight(FontWeight.Bold)
            .fontColor($r('app.color.ink_primary'))
            .width('100%')
            .padding({ left: Layout.gutter(this.store.currentBreakpoint), right: 16, top: 12, bottom: 12 })

          Column() {
            Segmented({
              options: ['封面', '桌面卡片皮肤'],
              selected: this.tab,
              onSelect: (index: number) => {
                this.tab = index;
              }
            })
              .width(Layout.useSidebar(this.store.currentBreakpoint) ? 440 : '100%')
          }
          .width('100%')
          .alignItems(HorizontalAlign.Center)
          .padding({ left: Layout.gutter(this.store.currentBreakpoint), right: Layout.gutter(this.store.currentBreakpoint), bottom: 16 })

          Scroll() {
            Column({ space: 4 }) {
              if (this.tab === 0) {
                ForEach(this.coverGroups(), (group: CoverGroup) => {
                  this.coverGroupSection(group)
                }, (group: CoverGroup) => group.title)
              } else {
                ForEach(this.skinGroups(), (group: SkinGroup) => {
                  this.skinGroupSection(group)
                }, (group: SkinGroup) => group.title)
              }
              Text('Pro 一次买断 · 解锁全部插画、照片封面与高级卡片皮肤')
                .fontSize(12)
                .fontColor($r('app.color.ink_secondary'))
                .width('100%')
                .textAlign(TextAlign.Center)
                .padding({ top: 16, bottom: 32 + Layout.tabBarInset(this.store.currentBreakpoint) })
            }
            .width('100%')
            .padding({ left: Layout.gutter(this.store.currentBreakpoint), right: Layout.gutter(this.store.currentBreakpoint) })
          }
          .width('100%')
          .layoutWeight(1)
          .align(Alignment.Top)
          .edgeEffect(EdgeEffect.Spring)
          .scrollBar(BarState.Off)
        }
        .width('100%')
        .height('100%')
        .constraintSize({ maxWidth: Layout.contentMax(this.store.currentBreakpoint) })
      }
      .width('100%')
      .height('100%')
      .alignItems(HorizontalAlign.Center)

      BottomSheet({
        show: this.showDetail,
        title: this.detailTitle(),
        panelHeight: this.tab === 0 ? (this.wide() ? 300 : 430) : 470,
        bottomInset: this.store.safeBottomVp,
        floating: this.wide(),
        maxWidth: 760,
        onClose: () => {
          this.showDetail = false;
        }
      }) {
        this.detailSheet()
      }
    }
    .width('100%')
    .height('100%')
  }

  private detailTitle(): string {
    if (this.tab === 0) {
      return coverById(this.selectedCoverId).name;
    }
    const skins: CardSkin[] = CARD_SKINS.filter((skin: CardSkin) => skin.id === this.selectedSkinId);
    return skins.length > 0 ? `${skins[0].name} · 卡片皮肤` : '卡片皮肤';
  }

  @Builder
  coverGroupSection(group: CoverGroup) {
    Column({ space: 12 }) {
      Text(group.title)
        .fontSize(13)
        .fontWeight(FontWeight.Medium)
        .fontColor($r('app.color.ink_secondary'))
        .width('100%')
        .padding({ left: 4, top: 12 })
      Flex({ wrap: FlexWrap.Wrap, space: { main: LengthMetrics.vp(12), cross: LengthMetrics.vp(12) } }) {
        ForEach(group.covers, (cover: CoverSpec) => {
          Column() {
            this.coverTile(cover)
          }
          .width(this.tileWidth())
        }, (cover: CoverSpec) => `${cover.id}_${this.store.isPro}_${this.store.settings.defaultCoverId}`)
      }
      .width('100%')
    }
    .width('100%')
  }

  @Builder
  skinGroupSection(group: SkinGroup) {
    Column({ space: 12 }) {
      Text(group.title)
        .fontSize(13)
        .fontWeight(FontWeight.Medium)
        .fontColor($r('app.color.ink_secondary'))
        .width('100%')
        .padding({ left: 4, top: 12 })
      Flex({ wrap: FlexWrap.Wrap, space: { main: LengthMetrics.vp(12), cross: LengthMetrics.vp(12) } }) {
        ForEach(group.skins, (skin: CardSkin) => {
          Column() {
            this.skinTile(skin)
          }
          .width(this.tileWidth())
        }, (skin: CardSkin) => `${skin.id}_${this.store.isPro}_${this.skinStatus(skin)}`)
      }
      .width('100%')
    }
    .width('100%')
  }
}
