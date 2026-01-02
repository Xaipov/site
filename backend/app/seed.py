from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession
from .models import Country, Program, PageContent


async def seed_basic(session: AsyncSession):
    portugal = (await session.exec(select(Country).where(Country.slug == "portugal"))).first()
    if not portugal:
        portugal = Country(
            name="Португалия",
            slug="portugal",
            description="ВНЖ через инвестиции",
            seo_title="ВНЖ Португалии",
            seo_description="Золотая виза",
        )
        session.add(portugal)

    turkey = (await session.exec(select(Country).where(Country.slug == "turkey"))).first()
    if not turkey:
        turkey = Country(
            name="Турция",
            slug="turkey",
            description="Гражданство через инвестиции",
            seo_title="Гражданство Турции",
            seo_description="Программа инвестиций",
        )
        session.add(turkey)

    await session.flush()

    gv = (await session.exec(select(Program).where(Program.slug == "portugal-golden-visa"))).first()
    if not gv and portugal.id:
        gv = Program(
            title="Golden Visa",
            slug="portugal-golden-visa",
            summary="Инвестиции от 280k",
            requirements="Инвестиции, отсутствие судимости",
            timeline="6-8 месяцев",
            cost="от 280 000 €",
            body="Сопровождение на всех этапах",
            country_id=portugal.id,
        )
        session.add(gv)

    turkey_prog = (await session.exec(select(Program).where(Program.slug == "turkey-cbi"))).first()
    if not turkey_prog and turkey.id:
        turkey_prog = Program(
            title="Гражданство Турции за инвестиции",
            slug="turkey-cbi",
            summary="Инвестиции в недвижимость от $400k",
            requirements="Покупка недвижимости",
            timeline="4-6 месяцев",
            cost="от $400k",
            body="Полное сопровождение",
            country_id=turkey.id,
        )
        session.add(turkey_prog)

    home = (await session.exec(select(PageContent).where(PageContent.key == "home"))).first()
    if not home:
        home = PageContent(
            key="home",
            title="Получение гражданства и ВНЖ",
            body="Мы сопровождаем на всех этапах",
            seo_title="Гражданство и ВНЖ",
            seo_description="Профессиональные услуги",
        )
        session.add(home)

    await session.commit()
